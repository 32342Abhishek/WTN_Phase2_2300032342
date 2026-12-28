package com.wtn.shopkart.inventory.config;

import com.wtn.shopkart.inventory.entity.InventoryItem;
import com.wtn.shopkart.inventory.repository.InventoryRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Configuration
public class DataSeeder {

    private record SeedItem(Long productId, String productName, int stock) {
    }

    /** Canonical catalog names (product ids 1-24) with their seed stock. */
    private static final List<SeedItem> SEED_ITEMS = List.of(
            new SeedItem(1L, "Apple iPhone 15 (128 GB)", 45),
            new SeedItem(2L, "HP Pavilion 14 Laptop Intel Core i5", 22),
            new SeedItem(3L, "boAt Airdopes 141 True Wireless Earbuds", 320),
            new SeedItem(4L, "Sony BRAVIA 55 inch 4K Ultra HD Smart TV", 18),
            new SeedItem(5L, "Noise ColorFit Pro 5 Smartwatch", 210),
            new SeedItem(6L, "Bewakoof Cotton Regular Fit T-Shirt (Pack of 3)", 500),
            new SeedItem(7L, "Nike Revolution 7 Running Shoes", 180),
            new SeedItem(8L, "AND Women Floral Summer Dress", 140),
            new SeedItem(9L, "WildHorn Leather Wallet RFID Protected", 400),
            new SeedItem(10L, "Prestige Non-Stick Cookware Set (5 Piece)", 95),
            new SeedItem(11L, "Pigeon Air Fryer 5.5L Digital", 60),
            new SeedItem(12L, "Bombay Dyeing Cotton Bedsheet King Size", 260),
            new SeedItem(13L, "Green Soul Ergonomic Office Chair", 35),
            new SeedItem(14L, "Minimalist Vitamin C Face Serum 30ml", 600),
            new SeedItem(15L, "Lakmé Matte Lipstick Set of 6", 350),
            new SeedItem(16L, "Philips ThermoProtect Hair Dryer 1800W", 120),
            new SeedItem(17L, "Boldfit Yoga Mat 6mm Anti-Skid", 300),
            new SeedItem(18L, "Kore Adjustable Dumbbell Set 20kg", 70),
            new SeedItem(19L, "SG English Willow Cricket Bat", 40),
            new SeedItem(20L, "Atomic Habits by James Clear (Paperback)", 800),
            new SeedItem(21L, "The Psychology of Money by Morgan Housel", 650),
            new SeedItem(22L, "JBL Flip 6 Bluetooth Speaker", 160),
            new SeedItem(23L, "Philips HL7756 Mixer Grinder 750W (3 Jars)", 85),
            new SeedItem(24L, "Levi's Denim Jacket Classic Fit", 110)
    );

    /**
     * Upsert on every start: existing rows for product ids 1-24 get the
     * canonical product name (migrating databases seeded by older versions)
     * while keeping their current stock; missing rows are inserted with the
     * seed stock. Inventory rows for other product ids are left untouched.
     */
    @Bean
    public CommandLineRunner seedInventory(InventoryRepository inventoryRepository) {
        return args -> {
            Map<Long, InventoryItem> byProductId = inventoryRepository.findAll().stream()
                    .collect(Collectors.toMap(InventoryItem::getProductId, Function.identity(),
                            (first, second) -> first));
            for (SeedItem seed : SEED_ITEMS) {
                InventoryItem existing = byProductId.get(seed.productId());
                if (existing == null) {
                    inventoryRepository.save(new InventoryItem(
                            seed.productId(), seed.productName(), seed.stock()));
                } else if (!seed.productName().equals(existing.getProductName())) {
                    existing.setProductName(seed.productName());
                    inventoryRepository.save(existing);
                }
            }
        };
    }
}
