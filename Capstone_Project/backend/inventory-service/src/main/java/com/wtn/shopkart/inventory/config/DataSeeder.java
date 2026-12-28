package com.wtn.shopkart.inventory.config;

import com.wtn.shopkart.inventory.entity.InventoryItem;
import com.wtn.shopkart.inventory.repository.InventoryRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataSeeder {

    @Bean
    public CommandLineRunner seedInventory(InventoryRepository inventoryRepository) {
        return args -> {
            if (inventoryRepository.count() == 0) {
                inventoryRepository.save(new InventoryItem(1L, "Nova X5 Pro Smartphone 5G", 45));
                inventoryRepository.save(new InventoryItem(2L, "AeroBook 14 Laptop Intel i5", 22));
                inventoryRepository.save(new InventoryItem(3L, "SoundWave Wireless Earbuds", 320));
                inventoryRepository.save(new InventoryItem(4L, "VisionMax 55 inch 4K Smart TV", 18));
                inventoryRepository.save(new InventoryItem(5L, "PulseFit Smartwatch Series 8", 210));
                inventoryRepository.save(new InventoryItem(6L, "Cotton Regular Fit T-Shirt Pack of 3", 500));
                inventoryRepository.save(new InventoryItem(7L, "Running Shoes FlexRun", 180));
                inventoryRepository.save(new InventoryItem(8L, "Women Floral Summer Dress", 140));
                inventoryRepository.save(new InventoryItem(9L, "Leather Wallet RFID Protected", 400));
                inventoryRepository.save(new InventoryItem(10L, "Non-Stick Cookware Set 5 Piece", 95));
                inventoryRepository.save(new InventoryItem(11L, "Air Fryer 5.5L Digital", 60));
                inventoryRepository.save(new InventoryItem(12L, "Cotton Bedsheet King Size", 260));
                inventoryRepository.save(new InventoryItem(13L, "Ergonomic Office Chair", 35));
                inventoryRepository.save(new InventoryItem(14L, "Vitamin C Face Serum 30ml", 600));
                inventoryRepository.save(new InventoryItem(15L, "Matte Lipstick Set of 6", 350));
                inventoryRepository.save(new InventoryItem(16L, "Hair Dryer 1800W Ionic", 120));
                inventoryRepository.save(new InventoryItem(17L, "Yoga Mat 6mm Anti-Skid", 300));
                inventoryRepository.save(new InventoryItem(18L, "Adjustable Dumbbell Set 20kg", 70));
                inventoryRepository.save(new InventoryItem(19L, "Cricket Bat English Willow", 40));
                inventoryRepository.save(new InventoryItem(20L, "Atomic Habits Paperback", 800));
                inventoryRepository.save(new InventoryItem(21L, "The Psychology of Money", 650));
                inventoryRepository.save(new InventoryItem(22L, "Bluetooth Speaker BoomBox", 160));
                inventoryRepository.save(new InventoryItem(23L, "Mixer Grinder 750W 3 Jars", 85));
                inventoryRepository.save(new InventoryItem(24L, "Denim Jacket Classic Fit", 110));
            }
        };
    }
}
