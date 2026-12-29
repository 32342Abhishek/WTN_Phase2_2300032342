package com.wtn.shopkart.delivery.service;

import com.wtn.shopkart.delivery.dto.DeliveryDtos.CreateShipmentRequest;
import com.wtn.shopkart.delivery.entity.DeliveryEvent;
import com.wtn.shopkart.delivery.entity.Shipment;
import com.wtn.shopkart.delivery.exception.ResourceNotFoundException;
import com.wtn.shopkart.delivery.repository.ShipmentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
public class DeliveryService {

    private static final Logger log = LoggerFactory.getLogger(DeliveryService.class);
    private static final List<String> STAGES =
            List.of("PLACED", "CONFIRMED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED");

    private final ShipmentRepository shipmentRepository;
    private final RestTemplate restTemplate;
    private final NotificationService notificationService;
    private final String orderUrl;

    public DeliveryService(ShipmentRepository shipmentRepository, RestTemplate restTemplate,
                           NotificationService notificationService,
                           @Value("${order.url:${ORDER_URL:http://localhost:8084}}") String orderUrl) {
        this.shipmentRepository = shipmentRepository;
        this.restTemplate = restTemplate;
        this.notificationService = notificationService;
        this.orderUrl = orderUrl;
    }

    public Shipment createShipment(CreateShipmentRequest request) {
        Shipment existing = shipmentRepository.findByOrderId(request.orderId()).orElse(null);
        if (existing != null) {
            // Backfill the email so later stage updates can notify.
            if ((existing.getCustomerEmail() == null || existing.getCustomerEmail().isBlank())
                    && request.customerEmail() != null && !request.customerEmail().isBlank()) {
                existing.setCustomerEmail(request.customerEmail());
                return shipmentRepository.save(existing);
            }
            return existing;
        }
        Shipment shipment = new Shipment();
        shipment.setOrderId(request.orderId());
        shipment.setUserId(request.userId());
        shipment.setCustomerEmail(request.customerEmail());
        shipment.setAddress(request.address());
        shipment.setStatus("PLACED");
        shipment.setCurrentLocation("ShopKart Fulfilment Centre, Bengaluru");
        shipment.setEstimatedDelivery(LocalDate.now().plusDays(4));
        shipment.addEvent(new DeliveryEvent("PLACED", "Order placed and received by ShopKart",
                "ShopKart Fulfilment Centre, Bengaluru"));
        return shipmentRepository.save(shipment);
    }

    public List<Shipment> getAll() {
        return shipmentRepository.findAll();
    }

    public Shipment getByOrder(Long orderId) {
        return shipmentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found for order: " + orderId));
    }

    /**
     * Set the shipment status directly (admin order-status change or
     * cancellation synced from order-service). Idempotent and does NOT
     * call back to order-service, so the two sync directions cannot loop.
     */
    public Shipment setStatus(Long orderId, String status) {
        if (status == null || status.isBlank()) {
            throw new IllegalArgumentException("status is required");
        }
        String next = status.trim().toUpperCase();
        if (!STAGES.contains(next) && !"CANCELLED".equals(next)) {
            throw new IllegalArgumentException("Invalid delivery status: " + status);
        }
        Shipment shipment = getByOrder(orderId);
        if (next.equals(shipment.getStatus())) {
            return shipment;
        }
        String location = switch (next) {
            case "CONFIRMED" -> "ShopKart Fulfilment Centre, Bengaluru";
            case "SHIPPED" -> "ShopKart Sortation Hub, Bengaluru";
            case "OUT_FOR_DELIVERY" -> "Nearest delivery station";
            case "DELIVERED" -> "Customer address";
            case "CANCELLED" -> shipment.getCurrentLocation();
            default -> shipment.getCurrentLocation();
        };
        String note = "CANCELLED".equals(next)
                ? "Order cancelled"
                : "Status updated to " + next;
        shipment.setStatus(next);
        shipment.setCurrentLocation(location);
        shipment.addEvent(new DeliveryEvent(next, note, location));
        Shipment saved = shipmentRepository.save(shipment);
        notificationService.sendDeliveryUpdate(saved.getCustomerEmail(), saved.getOrderId(),
                next, note, location, saved.getEstimatedDelivery());
        return saved;
    }

    public Shipment advance(Long orderId) {
        Shipment shipment = getByOrder(orderId);
        int index = STAGES.indexOf(shipment.getStatus());
        if ("CANCELLED".equals(shipment.getStatus()) || index < 0 || index >= STAGES.size() - 1) {
            return shipment;
        }
        String next = STAGES.get(index + 1);
        String location = switch (next) {
            case "CONFIRMED" -> "ShopKart Fulfilment Centre, Bengaluru";
            case "SHIPPED" -> "ShopKart Sortation Hub, Bengaluru";
            case "OUT_FOR_DELIVERY" -> "Nearest delivery station";
            case "DELIVERED" -> "Customer address";
            default -> shipment.getCurrentLocation();
        };
        String note = switch (next) {
            case "CONFIRMED" -> "Seller has confirmed and packed your order";
            case "SHIPPED" -> "Your package has been shipped";
            case "OUT_FOR_DELIVERY" -> "Your package is out for delivery";
            case "DELIVERED" -> "Package delivered successfully";
            default -> "Status updated to " + next;
        };
        shipment.setStatus(next);
        shipment.setCurrentLocation(location);
        shipment.addEvent(new DeliveryEvent(next, note, location));
        Shipment saved = shipmentRepository.save(shipment);
        notificationService.sendDeliveryUpdate(saved.getCustomerEmail(), saved.getOrderId(),
                next, note, location, saved.getEstimatedDelivery());

        // Keep the order status in sync (best effort).
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, String>> entity = new HttpEntity<>(Map.of("status", next), headers);
            restTemplate.exchange(orderUrl + "/api/orders/" + orderId + "/status",
                    HttpMethod.PUT, entity, Object.class);
        } catch (Exception ex) {
            log.warn("Order status sync failed for order {}: {}", orderId, ex.getMessage());
        }
        return saved;
    }
}
