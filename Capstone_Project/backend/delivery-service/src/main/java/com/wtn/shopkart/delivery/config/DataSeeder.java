package com.wtn.shopkart.delivery.config;

import com.wtn.shopkart.delivery.entity.DeliveryEvent;
import com.wtn.shopkart.delivery.entity.Shipment;
import com.wtn.shopkart.delivery.repository.ShipmentRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Configuration
public class DataSeeder {

    @Bean
    public CommandLineRunner seedShipment(ShipmentRepository shipmentRepository) {
        return args -> {
            if (shipmentRepository.count() == 0) {
                Shipment shipment = new Shipment();
                shipment.setOrderId(1L);
                shipment.setUserId(2L);
                shipment.setAddress("12, MG Road, Bengaluru - 560001");
                shipment.setStatus("SHIPPED");
                shipment.setCurrentLocation("ShopKart Sortation Hub, Bengaluru");
                shipment.setEstimatedDelivery(LocalDate.now().plusDays(2));
                shipment.setCreatedAt(LocalDateTime.now().minusDays(2));
                shipment.addEvent(new DeliveryEvent("PLACED", "Order placed and received by ShopKart",
                        "ShopKart Fulfilment Centre, Bengaluru", LocalDateTime.now().minusDays(2)));
                shipment.addEvent(new DeliveryEvent("CONFIRMED", "Seller has confirmed and packed your order",
                        "ShopKart Fulfilment Centre, Bengaluru", LocalDateTime.now().minusDays(2).plusHours(5)));
                shipment.addEvent(new DeliveryEvent("SHIPPED", "Your package has been shipped",
                        "ShopKart Sortation Hub, Bengaluru", LocalDateTime.now().minusDays(1)));
                shipmentRepository.save(shipment);
            }
        };
    }
}
