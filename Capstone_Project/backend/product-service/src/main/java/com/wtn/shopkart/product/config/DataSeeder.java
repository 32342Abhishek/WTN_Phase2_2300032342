package com.wtn.shopkart.product.config;

import com.wtn.shopkart.product.entity.Category;
import com.wtn.shopkart.product.entity.Product;
import com.wtn.shopkart.product.entity.Review;
import com.wtn.shopkart.product.repository.CategoryRepository;
import com.wtn.shopkart.product.repository.ProductRepository;
import com.wtn.shopkart.product.repository.ReviewRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

@Configuration
public class DataSeeder {

    @Bean
    public CommandLineRunner seedCatalog(ProductRepository productRepository,
                                         CategoryRepository categoryRepository,
                                         ReviewRepository reviewRepository) {
        return args -> {
            if (categoryRepository.count() == 0) {
                categoryRepository.save(new Category("Electronics", "Best of Electronics on ShopKart", "https://images.pexels.com/photos/16387546/pexels-photo-16387546/free-photo-of-camera-iphone-rellotge-de-polsera-auriculars.jpeg?auto=compress&cs=tinysrgb&w=800"));
                categoryRepository.save(new Category("Fashion", "Best of Fashion on ShopKart", "https://images.pexels.com/photos/11435536/pexels-photo-11435536.jpeg?auto=compress&cs=tinysrgb&w=800"));
                categoryRepository.save(new Category("Home & Kitchen", "Best of Home & Kitchen on ShopKart", "https://images.pexels.com/photos/6933769/pexels-photo-6933769.jpeg?auto=compress&cs=tinysrgb&w=800"));
                categoryRepository.save(new Category("Beauty", "Best of Beauty on ShopKart", "https://images.pexels.com/photos/4620873/pexels-photo-4620873.jpeg?auto=compress&cs=tinysrgb&w=800"));
                categoryRepository.save(new Category("Sports", "Best of Sports on ShopKart", "https://images.pexels.com/photos/6739958/pexels-photo-6739958.jpeg?auto=compress&cs=tinysrgb&w=800"));
                categoryRepository.save(new Category("Books", "Best of Books on ShopKart", "https://images.pexels.com/photos/9325321/pexels-photo-9325321.jpeg?auto=compress&cs=tinysrgb&w=800"));
            }
            upsertSeedProducts(productRepository, seedProducts());
            if (reviewRepository.count() == 0) {
                reviewRepository.save(new Review(1L, "Priya Sharma", 5, "Excellent phone",
                        "Camera and battery are superb. Display is bright and smooth, totally worth the price."));
                reviewRepository.save(new Review(1L, "Rahul Verma", 4, "Very good value",
                        "Fast performance for gaming and daily use. Charging could be a little faster."));
                reviewRepository.save(new Review(1L, "Ananya Iyer", 5, "Loved it",
                        "Shifted from an older phone and the difference is huge. Great speakers too."));
                reviewRepository.save(new Review(3L, "Karan Mehta", 4, "Great sound for the price",
                        "Bass is punchy and calls are clear. Case feels premium."));
                reviewRepository.save(new Review(3L, "Sneha Patel", 5, "Perfect for workouts",
                        "Fits well, does not fall out, and battery easily lasts a week of gym sessions."));
            }
        };
    }

    /**
     * The seeded catalog: 24 real-brand products, in id order 1-24 on a
     * fresh database. Category, rating, ratingCount, stock, imageUrl and
     * badge are carried over from the earlier catalog; name, brand, price,
     * mrp, highlights and description are the current canonical values.
     */
    private static List<Product> seedProducts() {
        List<Product> products = new ArrayList<>();
        products.add(new Product("Apple iPhone 15 (128 GB)", "Apple", "Electronics", 65999, 69900, 4.5, 12480, 45, "128 GB storage, 48MP camera, Dynamic Island, USB-C. Apple iPhone 15 (128 GB) - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "128 GB storage, 48MP camera, Dynamic Island, USB-C", "https://images.pexels.com/photos/6753219/pexels-photo-6753219.jpeg?auto=compress&cs=tinysrgb&w=800", ""));
        products.add(new Product("HP Pavilion 14 Laptop Intel Core i5", "HP", "Electronics", 54990, 72990, 4.6, 5320, 22, "Intel Core i5, 16GB RAM, 512GB SSD, backlit keyboard. HP Pavilion 14 Laptop Intel Core i5 - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "Intel Core i5, 16GB RAM, 512GB SSD, backlit keyboard", "https://images.pexels.com/photos/6372819/pexels-photo-6372819.jpeg?auto=compress&cs=tinysrgb&w=800", ""));
        products.add(new Product("boAt Airdopes 141 True Wireless Earbuds", "boAt", "Electronics", 1299, 4490, 4.3, 45210, 320, "42 hours playtime, ENx clear calls, low-latency gaming mode. boAt Airdopes 141 True Wireless Earbuds - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "42 hours playtime, ENx clear calls, low-latency gaming mode", "https://images.pexels.com/photos/3585795/pexels-photo-3585795.jpeg?auto=compress&cs=tinysrgb&w=800", "Bestseller"));
        products.add(new Product("Sony BRAVIA 55 inch 4K Ultra HD Smart TV", "Sony", "Electronics", 54990, 89990, 4.7, 8910, 18, "4K Ultra HD, Google TV, Dolby Vision and Atmos, voice remote. Sony BRAVIA 55 inch 4K Ultra HD Smart TV - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "4K Ultra HD, Google TV, Dolby Vision and Atmos, voice remote", "https://images.pexels.com/photos/7031884/pexels-photo-7031884.jpeg?auto=compress&cs=tinysrgb&w=800", "Top Rated"));
        products.add(new Product("Noise ColorFit Pro 5 Smartwatch", "Noise", "Electronics", 3499, 8999, 4.2, 28750, 210, "AMOLED display, Bluetooth calling, SpO2 and heart-rate tracking. Noise ColorFit Pro 5 Smartwatch - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "AMOLED display, Bluetooth calling, SpO2 and heart-rate tracking", "https://images.pexels.com/photos/11700618/pexels-photo-11700618.jpeg?auto=compress&cs=tinysrgb&w=800", "Bestseller"));
        products.add(new Product("Bewakoof Cotton Regular Fit T-Shirt (Pack of 3)", "Bewakoof", "Fashion", 899, 1999, 4.1, 19340, 500, "100% cotton, regular fit, pre-shrunk, pack of 3. Bewakoof Cotton Regular Fit T-Shirt (Pack of 3) - a popular Fashion pick on ShopKart with quality checks, easy returns and fast delivery.", "100% cotton, regular fit, pre-shrunk, pack of 3", "https://images.pexels.com/photos/8015312/pexels-photo-8015312.jpeg?auto=compress&cs=tinysrgb&w=800", "Great Deal"));
        products.add(new Product("Nike Revolution 7 Running Shoes", "Nike", "Fashion", 3595, 4995, 4.4, 11230, 180, "Lightweight mesh upper, cushioned foam midsole. Nike Revolution 7 Running Shoes - a popular Fashion pick on ShopKart with quality checks, easy returns and fast delivery.", "Lightweight mesh upper, cushioned foam midsole", "https://images.pexels.com/photos/1456737/pexels-photo-1456737.jpeg?auto=compress&cs=tinysrgb&w=800", "Great Deal"));
        products.add(new Product("AND Women Floral Summer Dress", "AND", "Fashion", 1299, 2999, 4.3, 7640, 140, "Breathable fabric, floral print, knee length. AND Women Floral Summer Dress - a popular Fashion pick on ShopKart with quality checks, easy returns and fast delivery.", "Breathable fabric, floral print, knee length", "https://images.pexels.com/photos/7588851/pexels-photo-7588851.jpeg?auto=compress&cs=tinysrgb&w=800", "Great Deal"));
        products.add(new Product("WildHorn Leather Wallet RFID Protected", "WildHorn", "Fashion", 599, 1499, 4.5, 22100, 400, "Genuine leather, RFID protection, 8 card slots. WildHorn Leather Wallet RFID Protected - a popular Fashion pick on ShopKart with quality checks, easy returns and fast delivery.", "Genuine leather, RFID protection, 8 card slots", "https://images.pexels.com/photos/915917/pexels-photo-915917.jpeg?auto=compress&cs=tinysrgb&w=800", "Bestseller"));
        products.add(new Product("Prestige Non-Stick Cookware Set (5 Piece)", "Prestige", "Home & Kitchen", 2499, 5999, 4.4, 9870, 95, "Induction base, PFOA-free non-stick coating, 5 pieces. Prestige Non-Stick Cookware Set (5 Piece) - a popular Home & Kitchen pick on ShopKart with quality checks, easy returns and fast delivery.", "Induction base, PFOA-free non-stick coating, 5 pieces", "https://images.pexels.com/photos/4509047/pexels-photo-4509047.jpeg?auto=compress&cs=tinysrgb&w=800", "Great Deal"));
        products.add(new Product("Pigeon Air Fryer 5.5L Digital", "Pigeon", "Home & Kitchen", 5999, 11999, 4.6, 15420, 60, "5.5L capacity, digital touch panel, 85% less oil. Pigeon Air Fryer 5.5L Digital - a popular Home & Kitchen pick on ShopKart with quality checks, easy returns and fast delivery.", "5.5L capacity, digital touch panel, 85% less oil", "https://bydash.com/cdn/shop/products/DMAF360RD_Hero_2.jpg?v=1673370296&width=1946", ""));
        products.add(new Product("Bombay Dyeing Cotton Bedsheet King Size", "Bombay Dyeing", "Home & Kitchen", 999, 2499, 4.2, 13450, 260, "144 TC cotton, king size, 2 pillow covers. Bombay Dyeing Cotton Bedsheet King Size - a popular Home & Kitchen pick on ShopKart with quality checks, easy returns and fast delivery.", "144 TC cotton, king size, 2 pillow covers", "https://images.pexels.com/photos/8251914/pexels-photo-8251914.jpeg?auto=compress&cs=tinysrgb&w=800", "Great Deal"));
        products.add(new Product("Green Soul Ergonomic Office Chair", "Green Soul", "Home & Kitchen", 8999, 18999, 4.5, 4320, 35, "Lumbar support, adjustable armrests, breathable mesh back. Green Soul Ergonomic Office Chair - a popular Home & Kitchen pick on ShopKart with quality checks, easy returns and fast delivery.", "Lumbar support, adjustable armrests, breathable mesh back", "https://images.pexels.com/photos/5824550/pexels-photo-5824550.jpeg?auto=compress&cs=tinysrgb&w=800", ""));
        products.add(new Product("Minimalist Vitamin C Face Serum 30ml", "Minimalist", "Beauty", 499, 999, 4.3, 31200, 600, "10% vitamin C, fragrance-free, dermatologist tested. Minimalist Vitamin C Face Serum 30ml - a popular Beauty pick on ShopKart with quality checks, easy returns and fast delivery.", "10% vitamin C, fragrance-free, dermatologist tested", "https://images.pexels.com/photos/7321710/pexels-photo-7321710.jpeg?auto=compress&cs=tinysrgb&w=800", "Bestseller"));
        products.add(new Product("Lakmé Matte Lipstick Set of 6", "Lakmé", "Beauty", 699, 1499, 4.1, 8760, 350, "Matte finish, long lasting, set of 6 shades. Lakmé Matte Lipstick Set of 6 - a popular Beauty pick on ShopKart with quality checks, easy returns and fast delivery.", "Matte finish, long lasting, set of 6 shades", "https://images.pexels.com/photos/7810564/pexels-photo-7810564.jpeg?auto=compress&cs=tinysrgb&w=800", ""));
        products.add(new Product("Philips ThermoProtect Hair Dryer 1800W", "Philips", "Beauty", 1499, 3499, 4.4, 6540, 120, "ThermoProtect temperature setting, cool shot, foldable handle. Philips ThermoProtect Hair Dryer 1800W - a popular Beauty pick on ShopKart with quality checks, easy returns and fast delivery.", "ThermoProtect temperature setting, cool shot, foldable handle", "https://images.pexels.com/photos/7755521/pexels-photo-7755521.jpeg?auto=compress&cs=tinysrgb&w=800", "Great Deal"));
        products.add(new Product("Boldfit Yoga Mat 6mm Anti-Skid", "Boldfit", "Sports", 699, 1799, 4.3, 17890, 300, "6mm extra-thick cushioning, anti-skid surface, carry strap. Boldfit Yoga Mat 6mm Anti-Skid - a popular Sports pick on ShopKart with quality checks, easy returns and fast delivery.", "6mm extra-thick cushioning, anti-skid surface, carry strap", "https://images.pexels.com/photos/8437015/pexels-photo-8437015.jpeg?auto=compress&cs=tinysrgb&w=800", "Great Deal"));
        products.add(new Product("Kore Adjustable Dumbbell Set 20kg", "Kore", "Sports", 2999, 5999, 4.6, 5430, 70, "Adjustable cast-iron plates up to 20kg, chrome handles. Kore Adjustable Dumbbell Set 20kg - a popular Sports pick on ShopKart with quality checks, easy returns and fast delivery.", "Adjustable cast-iron plates up to 20kg, chrome handles", "https://images.pexels.com/photos/1587202/pexels-photo-1587202.jpeg?auto=compress&cs=tinysrgb&w=800", ""));
        products.add(new Product("SG English Willow Cricket Bat", "SG", "Sports", 4499, 8999, 4.7, 3210, 40, "English willow, knocked-in, full-size short handle. SG English Willow Cricket Bat - a popular Sports pick on ShopKart with quality checks, easy returns and fast delivery.", "English willow, knocked-in, full-size short handle", "https://images.pexels.com/photos/4747326/pexels-photo-4747326.jpeg?auto=compress&cs=tinysrgb&w=800", "Top Rated"));
        products.add(new Product("Atomic Habits by James Clear (Paperback)", "Penguin", "Books", 499, 799, 4.8, 45670, 800, "Bestseller by James Clear - tiny changes, remarkable results. Atomic Habits by James Clear (Paperback) - a popular Books pick on ShopKart with quality checks, easy returns and fast delivery.", "Bestseller by James Clear - tiny changes, remarkable results", "https://images.pexels.com/photos/23833967/pexels-photo-23833967.jpeg?auto=compress&cs=tinysrgb&w=800", "Bestseller"));
        products.add(new Product("The Psychology of Money by Morgan Housel", "Jaico", "Books", 399, 599, 4.7, 28900, 650, "Timeless lessons on wealth, greed and happiness by Morgan Housel. The Psychology of Money by Morgan Housel - a popular Books pick on ShopKart with quality checks, easy returns and fast delivery.", "Timeless lessons on wealth, greed and happiness by Morgan Housel", "https://images.pexels.com/photos/5632401/pexels-photo-5632401.jpeg?auto=compress&cs=tinysrgb&w=800", "Bestseller"));
        products.add(new Product("JBL Flip 6 Bluetooth Speaker", "JBL", "Electronics", 8999, 11999, 4.4, 14230, 160, "JBL PartyBoost, IP67 waterproof, 12 hours playtime. JBL Flip 6 Bluetooth Speaker - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "JBL PartyBoost, IP67 waterproof, 12 hours playtime", "https://images.pexels.com/photos/34241799/pexels-photo-34241799/free-photo-of-portable-bluetooth-speaker-against-yellow-background.jpeg?auto=compress&cs=tinysrgb&w=800", "Great Deal"));
        products.add(new Product("Philips HL7756 Mixer Grinder 750W (3 Jars)", "Philips", "Home & Kitchen", 3299, 7499, 4.5, 7650, 85, "750W motor, 3 stainless-steel jars, 2-year warranty. Philips HL7756 Mixer Grinder 750W (3 Jars) - a popular Home & Kitchen pick on ShopKart with quality checks, easy returns and fast delivery.", "750W motor, 3 stainless-steel jars, 2-year warranty", "https://images.pexels.com/photos/6802632/pexels-photo-6802632.jpeg?auto=compress&cs=tinysrgb&w=800", "Great Deal"));
        products.add(new Product("Levi's Denim Jacket Classic Fit", "Levi's", "Fashion", 2799, 4999, 4.2, 4980, 110, "Classic fit, stretch denim, button closure. Levi's Denim Jacket Classic Fit - a popular Fashion pick on ShopKart with quality checks, easy returns and fast delivery.", "Classic fit, stretch denim, button closure", "https://images.pexels.com/photos/6770027/pexels-photo-6770027.jpeg?auto=compress&cs=tinysrgb&w=800", ""));
        return products;
    }

    /**
     * Upsert migration, run on every start so a database seeded by an older
     * version picks up the canonical catalog instead of hiding it behind
     * "seed only if empty". For each of the 24 seed products, in order:
     * match the existing row by id (1-24), else by canonical name, else by
     * the seed imageUrl (which identifies a row seeded by an older version
     * even if its name/brand differ); then update name, brand, price, mrp,
     * highlights, description and imageUrl, preserving the row's category,
     * rating, ratingCount, stock and badge. Missing seed products are
     * inserted. Products beyond the 24 seed rows (e.g. added by an admin)
     * are never touched. Note: admin edits to those updated fields on rows
     * 1-24 are overwritten on restart - that is what makes the migration
     * reliable for the demo catalog.
     */
    private static void upsertSeedProducts(ProductRepository productRepository,
                                           List<Product> seedProducts) {
        List<Product> existing = productRepository.findAll();
        if (existing.isEmpty()) {
            productRepository.saveAll(seedProducts);
            return;
        }
        Map<Long, Product> byId = new HashMap<>();
        Map<String, Product> byName = new HashMap<>();
        Map<String, Product> byImageUrl = new HashMap<>();
        for (Product product : existing) {
            if (product.getId() != null) {
                byId.put(product.getId(), product);
            }
            if (product.getName() != null) {
                byName.putIfAbsent(product.getName().toLowerCase(Locale.ROOT), product);
            }
            if (product.getImageUrl() != null) {
                byImageUrl.putIfAbsent(product.getImageUrl(), product);
            }
        }
        Set<Long> claimedIds = new HashSet<>();
        List<Product> toSave = new ArrayList<>();
        for (int i = 0; i < seedProducts.size(); i++) {
            Product seed = seedProducts.get(i);
            Product match = byId.get((long) (i + 1));
            if (match == null || claimedIds.contains(match.getId())) {
                match = byName.get(seed.getName().toLowerCase(Locale.ROOT));
            }
            if (match == null || claimedIds.contains(match.getId())) {
                match = byImageUrl.get(seed.getImageUrl());
            }
            if (match == null || claimedIds.contains(match.getId())) {
                toSave.add(seed);
                continue;
            }
            claimedIds.add(match.getId());
            match.setName(seed.getName());
            match.setBrand(seed.getBrand());
            match.setPrice(seed.getPrice());
            match.setMrp(seed.getMrp());
            match.setHighlights(seed.getHighlights());
            match.setDescription(seed.getDescription());
            match.setImageUrl(seed.getImageUrl());
            toSave.add(match);
        }
        productRepository.saveAll(toSave);
    }
}
