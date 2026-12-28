package com.wtn.shopkart.order.config;

import com.wtn.shopkart.order.entity.Order;
import com.wtn.shopkart.order.entity.OrderItem;
import com.wtn.shopkart.order.repository.OrderRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDateTime;

@Configuration
public class DataSeeder {

    private static final String SEED_ORDER_NUMBER = "SK100001";
    private static final String EARBUDS_NAME = "boAt Airdopes 141 True Wireless Earbuds";
    private static final double EARBUDS_PRICE = 1299;
    private static final String BOOK_NAME = "Atomic Habits by James Clear (Paperback)";
    private static final double BOOK_PRICE = 499;

    @Bean
    public CommandLineRunner seedOrder(OrderRepository orderRepository) {
        return args -> {
            if (orderRepository.count() == 0) {
                Order order = new Order();
                order.setOrderNumber(SEED_ORDER_NUMBER);
                order.setUserId(2L);
                order.setCustomerName("Demo Customer");
                order.setEmail("customer@shopkart.in");
                order.setPhone("9000000002");
                order.setAddress("12, MG Road");
                order.setCity("Bengaluru");
                order.setPincode("560001");
                order.setPaymentMethod("UPI");
                order.setStatus("SHIPPED");
                order.setCreatedAt(LocalDateTime.now().minusDays(2));
                order.addItem(new OrderItem(3L, EARBUDS_NAME, EARBUDS_PRICE, 1, "https://images.pexels.com/photos/3585795/pexels-photo-3585795.jpeg?auto=compress&cs=tinysrgb&w=800"));
                order.addItem(new OrderItem(20L, BOOK_NAME, BOOK_PRICE, 1, "https://images.pexels.com/photos/23833967/pexels-photo-23833967.jpeg?auto=compress&cs=tinysrgb&w=800"));
                order.setTotalAmount(EARBUDS_PRICE + BOOK_PRICE);
                orderRepository.save(order);
                return;
            }
            migrateSeedOrder(orderRepository);
        };
    }

    /**
     * If the demo order was seeded by an older version, refresh its two
     * items (matched by product id) to the canonical names/prices and fix
     * the total. Real customer orders are never touched.
     */
    private void migrateSeedOrder(OrderRepository orderRepository) {
        for (Order order : orderRepository.findAll()) {
            if (!SEED_ORDER_NUMBER.equals(order.getOrderNumber()) || order.getItems() == null) {
                continue;
            }
            boolean changed = false;
            for (OrderItem item : order.getItems()) {
                if (item.getProductId() != null && item.getProductId() == 3L
                        && (!EARBUDS_NAME.equals(item.getProductName())
                        || item.getPrice() != EARBUDS_PRICE)) {
                    item.setProductName(EARBUDS_NAME);
                    item.setPrice(EARBUDS_PRICE);
                    changed = true;
                }
                if (item.getProductId() != null && item.getProductId() == 20L
                        && (!BOOK_NAME.equals(item.getProductName())
                        || item.getPrice() != BOOK_PRICE)) {
                    item.setProductName(BOOK_NAME);
                    item.setPrice(BOOK_PRICE);
                    changed = true;
                }
            }
            if (changed) {
                double total = order.getItems().stream()
                        .mapToDouble(item -> item.getPrice() * item.getQuantity())
                        .sum();
                order.setTotalAmount(total);
                orderRepository.save(order);
            }
        }
    }
}
