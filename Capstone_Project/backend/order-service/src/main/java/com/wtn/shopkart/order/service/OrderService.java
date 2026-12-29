package com.wtn.shopkart.order.service;

import com.wtn.shopkart.order.dto.OrderDtos.PlaceOrderRequest;
import com.wtn.shopkart.order.entity.Order;
import com.wtn.shopkart.order.entity.OrderItem;
import com.wtn.shopkart.order.exception.ResourceNotFoundException;
import com.wtn.shopkart.order.repository.OrderRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class OrderService {

    private static final Logger log = LoggerFactory.getLogger(OrderService.class);

    private final OrderRepository orderRepository;
    private final RestTemplate restTemplate;
    private final NotificationService notificationService;
    private final String inventoryUrl;
    private final String deliveryUrl;

    public OrderService(OrderRepository orderRepository, RestTemplate restTemplate,
                        NotificationService notificationService,
                        @Value("${inventory.url:${INVENTORY_URL:http://localhost:8086}}") String inventoryUrl,
                        @Value("${delivery.url:${DELIVERY_URL:http://localhost:8087}}") String deliveryUrl) {
        this.orderRepository = orderRepository;
        this.restTemplate = restTemplate;
        this.notificationService = notificationService;
        this.inventoryUrl = inventoryUrl;
        this.deliveryUrl = deliveryUrl;
    }

    public Order placeOrder(PlaceOrderRequest request) {
        Order order = new Order();
        order.setOrderNumber("SK" + System.currentTimeMillis()
                + ThreadLocalRandom.current().nextInt(100, 1000));
        order.setUserId(request.userId());
        order.setCustomerName(request.customerName());
        // customerEmail (sent by the frontend) and the older email field are
        // the same inbox; keep both filled so notifications always find it.
        String customerEmail = request.customerEmail() != null && !request.customerEmail().isBlank()
                ? request.customerEmail() : request.email();
        order.setEmail(request.email() != null && !request.email().isBlank()
                ? request.email() : customerEmail);
        order.setCustomerEmail(customerEmail);
        order.setPhone(request.phone());
        order.setAddress(request.address());
        order.setCity(request.city());
        order.setPincode(request.pincode());
        order.setPaymentMethod(request.paymentMethod());
        double computedTotal = request.items().stream()
                .mapToDouble(item -> item.price() * Math.max(1, item.quantity())).sum();
        order.setTotalAmount(request.totalAmount() > 0 ? request.totalAmount() : computedTotal);
        order.setStatus("PLACED");
        request.items().forEach(item -> order.addItem(new OrderItem(item.productId(), item.productName(),
                item.price(), Math.max(1, item.quantity()), item.imageUrl())));
        Order saved = orderRepository.save(order);
        // Async, best-effort invoice email; never blocks/fails the order.
        notificationService.sendOrderPlaced(saved);

        // Best-effort downstream calls: an order must still succeed if a
        // downstream service is down during the demo.
        saved.getItems().forEach(item -> {
            try {
                restTemplate.postForObject(inventoryUrl + "/api/inventory/reduce",
                        Map.of("productId", item.getProductId(), "quantity", item.getQuantity()), Object.class);
            } catch (Exception ex) {
                log.warn("Inventory reduce failed for product {}: {}", item.getProductId(), ex.getMessage());
            }
        });
        try {
            String fullAddress = saved.getAddress() + ", " + saved.getCity() + " - " + saved.getPincode();
            Map<String, Object> shipment = new HashMap<>();
            shipment.put("orderId", saved.getId());
            shipment.put("userId", saved.getUserId());
            shipment.put("address", fullAddress);
            if (saved.getCustomerEmail() != null) {
                shipment.put("customerEmail", saved.getCustomerEmail());
            }
            restTemplate.postForObject(deliveryUrl + "/api/delivery", shipment, Object.class);
        } catch (Exception ex) {
            log.warn("Delivery creation failed for order {}: {}", saved.getId(), ex.getMessage());
        }
        return saved;
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc();
    }

    public Order getById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + id));
    }

    public List<Order> getByUser(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public Order updateStatus(Long id, String status) {
        if (status == null || status.isBlank()) {
            throw new IllegalArgumentException("status is required");
        }
        Order order = getById(id);
        order.setStatus(status.trim().toUpperCase());
        Order saved = orderRepository.save(order);
        // Keep the delivery shipment in sync (admin status change / cancel
        // from the Orders tab must not leave delivery_shipments stale).
        // Best effort; delivery setStatus does not call back, so no loop.
        try {
            org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
            headers.setContentType(org.springframework.http.MediaType.APPLICATION_JSON);
            org.springframework.http.HttpEntity<Map<String, String>> entity =
                    new org.springframework.http.HttpEntity<>(Map.of("status", saved.getStatus()), headers);
            restTemplate.exchange(deliveryUrl + "/api/delivery/order/" + id + "/status",
                    org.springframework.http.HttpMethod.PUT, entity, Object.class);
        } catch (Exception ex) {
            log.warn("Delivery status sync failed for order {}: {}", id, ex.getMessage());
        }
        return saved;
    }

    public Order cancel(Long id) {
        return updateStatus(id, "CANCELLED");
    }
}
