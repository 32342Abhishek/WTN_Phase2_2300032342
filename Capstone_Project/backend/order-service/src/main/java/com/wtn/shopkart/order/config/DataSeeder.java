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

    @Bean
    public CommandLineRunner seedOrder(OrderRepository orderRepository) {
        return args -> {
            if (orderRepository.count() == 0) {
                Order order = new Order();
                order.setOrderNumber("SK100001");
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
                order.addItem(new OrderItem(3L, "SoundWave Wireless Earbuds", 1999, 1, "https://images.pexels.com/photos/3585795/pexels-photo-3585795.jpeg?auto=compress&cs=tinysrgb&w=800"));
                order.addItem(new OrderItem(20L, "Atomic Habits Paperback", 499, 1, "https://images.pexels.com/photos/23833967/pexels-photo-23833967.jpeg?auto=compress&cs=tinysrgb&w=800"));
                order.setTotalAmount(2498);
                orderRepository.save(order);
            }
        };
    }
}
