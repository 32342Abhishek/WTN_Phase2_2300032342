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
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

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
            List<Product> seedProducts = seedProducts();
            if (productRepository.count() == 0) {
                productRepository.saveAll(seedProducts);
            } else {
                migrateOldProductImages(productRepository, seedProducts);
            }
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
     * The seeded catalog. Image URLs live here; if they are updated to real
     * photo URLs, migrateOldProductImages below pushes them into databases
     * that were seeded by an older version.
     */
    private static List<Product> seedProducts() {
        List<Product> products = new ArrayList<>();
        products.add(new Product("Nova X5 Pro Smartphone 5G", "Nova", "Electronics", 24999, 32999, 4.5, 12480, 45, "8GB RAM, 256GB storage, 108MP camera. Nova X5 Pro Smartphone 5G - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "8GB RAM, 256GB storage, 108MP camera", "https://images.pexels.com/photos/6753219/pexels-photo-6753219.jpeg?auto=compress&cs=tinysrgb&w=800", ""));
        products.add(new Product("AeroBook 14 Laptop Intel i5", "AeroBook", "Electronics", 54990, 72990, 4.6, 5320, 22, "16GB RAM, 512GB SSD, backlit keyboard. AeroBook 14 Laptop Intel i5 - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "16GB RAM, 512GB SSD, backlit keyboard", "https://images.pexels.com/photos/6372819/pexels-photo-6372819.jpeg?auto=compress&cs=tinysrgb&w=800", ""));
        products.add(new Product("SoundWave Wireless Earbuds", "SoundWave", "Electronics", 1999, 4999, 4.3, 45210, 320, "36h playtime, ENC calls, fast charge. SoundWave Wireless Earbuds - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "36h playtime, ENC calls, fast charge", "https://images.pexels.com/photos/3585795/pexels-photo-3585795.jpeg?auto=compress&cs=tinysrgb&w=800", "Bestseller"));
        products.add(new Product("VisionMax 55 inch 4K Smart TV", "VisionMax", "Electronics", 38999, 64999, 4.7, 8910, 18, "Dolby Vision, hands-free voice. VisionMax 55 inch 4K Smart TV - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "Dolby Vision, hands-free voice", "https://images.pexels.com/photos/7031884/pexels-photo-7031884.jpeg?auto=compress&cs=tinysrgb&w=800", "Top Rated"));
        products.add(new Product("PulseFit Smartwatch Series 8", "PulseFit", "Electronics", 3499, 8999, 4.2, 28750, 210, "AMOLED, SpO2, Bluetooth calling. PulseFit Smartwatch Series 8 - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "AMOLED, SpO2, Bluetooth calling", "https://images.pexels.com/photos/11700618/pexels-photo-11700618.jpeg?auto=compress&cs=tinysrgb&w=800", "Bestseller"));
        products.add(new Product("Cotton Regular Fit T-Shirt Pack of 3", "UrbanThread", "Fashion", 899, 1999, 4.1, 19340, 500, "100% cotton, pre-shrunk. Cotton Regular Fit T-Shirt Pack of 3 - a popular Fashion pick on ShopKart with quality checks, easy returns and fast delivery.", "100% cotton, pre-shrunk", "https://images.pexels.com/photos/8015312/pexels-photo-8015312.jpeg?auto=compress&cs=tinysrgb&w=800", "Great Deal"));
        products.add(new Product("Running Shoes FlexRun", "StrideX", "Fashion", 1799, 3999, 4.4, 11230, 180, "Lightweight mesh, cushioned sole. Running Shoes FlexRun - a popular Fashion pick on ShopKart with quality checks, easy returns and fast delivery.", "Lightweight mesh, cushioned sole", "https://images.pexels.com/photos/1456737/pexels-photo-1456737.jpeg?auto=compress&cs=tinysrgb&w=800", "Great Deal"));
        products.add(new Product("Women Floral Summer Dress", "UrbanThread", "Fashion", 1299, 2999, 4.3, 7640, 140, "Breathable rayon, knee length. Women Floral Summer Dress - a popular Fashion pick on ShopKart with quality checks, easy returns and fast delivery.", "Breathable rayon, knee length", "https://images.pexels.com/photos/7588851/pexels-photo-7588851.jpeg?auto=compress&cs=tinysrgb&w=800", "Great Deal"));
        products.add(new Product("Leather Wallet RFID Protected", "CraftLine", "Fashion", 599, 1499, 4.5, 22100, 400, "Genuine leather, 8 card slots. Leather Wallet RFID Protected - a popular Fashion pick on ShopKart with quality checks, easy returns and fast delivery.", "Genuine leather, 8 card slots", "https://images.pexels.com/photos/915917/pexels-photo-915917.jpeg?auto=compress&cs=tinysrgb&w=800", "Bestseller"));
        products.add(new Product("Non-Stick Cookware Set 5 Piece", "KitchenPro", "Home & Kitchen", 2499, 5999, 4.4, 9870, 95, "Induction base, PFOA free. Non-Stick Cookware Set 5 Piece - a popular Home & Kitchen pick on ShopKart with quality checks, easy returns and fast delivery.", "Induction base, PFOA free", "https://images.pexels.com/photos/4509047/pexels-photo-4509047.jpeg?auto=compress&cs=tinysrgb&w=800", "Great Deal"));
        products.add(new Product("Air Fryer 5.5L Digital", "KitchenPro", "Home & Kitchen", 5999, 11999, 4.6, 15420, 60, "85% less oil, 8 presets. Air Fryer 5.5L Digital - a popular Home & Kitchen pick on ShopKart with quality checks, easy returns and fast delivery.", "85% less oil, 8 presets", "https://bydash.com/cdn/shop/products/DMAF360RD_Hero_2.jpg?v=1673370296&width=1946", ""));
        products.add(new Product("Cotton Bedsheet King Size", "HomeNest", "Home & Kitchen", 999, 2499, 4.2, 13450, 260, "144 TC, 2 pillow covers. Cotton Bedsheet King Size - a popular Home & Kitchen pick on ShopKart with quality checks, easy returns and fast delivery.", "144 TC, 2 pillow covers", "https://images.pexels.com/photos/8251914/pexels-photo-8251914.jpeg?auto=compress&cs=tinysrgb&w=800", "Great Deal"));
        products.add(new Product("Ergonomic Office Chair", "HomeNest", "Home & Kitchen", 8999, 18999, 4.5, 4320, 35, "Lumbar support, adjustable arms. Ergonomic Office Chair - a popular Home & Kitchen pick on ShopKart with quality checks, easy returns and fast delivery.", "Lumbar support, adjustable arms", "https://images.pexels.com/photos/5824550/pexels-photo-5824550.jpeg?auto=compress&cs=tinysrgb&w=800", ""));
        products.add(new Product("Vitamin C Face Serum 30ml", "GlowSkin", "Beauty", 499, 999, 4.3, 31200, 600, "15% vitamin C, dermat tested. Vitamin C Face Serum 30ml - a popular Beauty pick on ShopKart with quality checks, easy returns and fast delivery.", "15% vitamin C, dermat tested", "https://images.pexels.com/photos/7321710/pexels-photo-7321710.jpeg?auto=compress&cs=tinysrgb&w=800", "Bestseller"));
        products.add(new Product("Matte Lipstick Set of 6", "GlowSkin", "Beauty", 699, 1499, 4.1, 8760, 350, "Long lasting, smudge proof. Matte Lipstick Set of 6 - a popular Beauty pick on ShopKart with quality checks, easy returns and fast delivery.", "Long lasting, smudge proof", "https://images.pexels.com/photos/7810564/pexels-photo-7810564.jpeg?auto=compress&cs=tinysrgb&w=800", ""));
        products.add(new Product("Hair Dryer 1800W Ionic", "StylePro", "Beauty", 1499, 3499, 4.4, 6540, 120, "Cool shot, foldable handle. Hair Dryer 1800W Ionic - a popular Beauty pick on ShopKart with quality checks, easy returns and fast delivery.", "Cool shot, foldable handle", "https://images.pexels.com/photos/7755521/pexels-photo-7755521.jpeg?auto=compress&cs=tinysrgb&w=800", "Great Deal"));
        products.add(new Product("Yoga Mat 6mm Anti-Skid", "FlexFit", "Sports", 699, 1799, 4.3, 17890, 300, "Extra thick, carry strap. Yoga Mat 6mm Anti-Skid - a popular Sports pick on ShopKart with quality checks, easy returns and fast delivery.", "Extra thick, carry strap", "https://images.pexels.com/photos/8437015/pexels-photo-8437015.jpeg?auto=compress&cs=tinysrgb&w=800", "Great Deal"));
        products.add(new Product("Adjustable Dumbbell Set 20kg", "FlexFit", "Sports", 2999, 5999, 4.6, 5430, 70, "Cast iron plates, chrome handles. Adjustable Dumbbell Set 20kg - a popular Sports pick on ShopKart with quality checks, easy returns and fast delivery.", "Cast iron plates, chrome handles", "https://images.pexels.com/photos/1587202/pexels-photo-1587202.jpeg?auto=compress&cs=tinysrgb&w=800", ""));
        products.add(new Product("Cricket Bat English Willow", "StrideX", "Sports", 4499, 8999, 4.7, 3210, 40, "Grade 1 willow, knocked-in. Cricket Bat English Willow - a popular Sports pick on ShopKart with quality checks, easy returns and fast delivery.", "Grade 1 willow, knocked-in", "https://images.pexels.com/photos/4747326/pexels-photo-4747326.jpeg?auto=compress&cs=tinysrgb&w=800", "Top Rated"));
        products.add(new Product("Atomic Habits Paperback", "Penguin", "Books", 499, 799, 4.8, 45670, 800, "Bestseller, tiny changes remarkable results. Atomic Habits Paperback - a popular Books pick on ShopKart with quality checks, easy returns and fast delivery.", "Bestseller, tiny changes remarkable results", "https://images.pexels.com/photos/23833967/pexels-photo-23833967.jpeg?auto=compress&cs=tinysrgb&w=800", "Bestseller"));
        products.add(new Product("The Psychology of Money", "Jaico", "Books", 399, 599, 4.7, 28900, 650, "Timeless lessons on wealth. The Psychology of Money - a popular Books pick on ShopKart with quality checks, easy returns and fast delivery.", "Timeless lessons on wealth", "https://images.pexels.com/photos/5632401/pexels-photo-5632401.jpeg?auto=compress&cs=tinysrgb&w=800", "Bestseller"));
        products.add(new Product("Bluetooth Speaker BoomBox", "SoundWave", "Electronics", 2799, 6999, 4.4, 14230, 160, "24W, IPX7, 18h battery. Bluetooth Speaker BoomBox - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "24W, IPX7, 18h battery", "https://images.pexels.com/photos/34241799/pexels-photo-34241799/free-photo-of-portable-bluetooth-speaker-against-yellow-background.jpeg?auto=compress&cs=tinysrgb&w=800", "Great Deal"));
        products.add(new Product("Mixer Grinder 750W 3 Jars", "KitchenPro", "Home & Kitchen", 3299, 7499, 4.5, 7650, 85, "Stainless jars, 2yr warranty. Mixer Grinder 750W 3 Jars - a popular Home & Kitchen pick on ShopKart with quality checks, easy returns and fast delivery.", "Stainless jars, 2yr warranty", "https://images.pexels.com/photos/6802632/pexels-photo-6802632.jpeg?auto=compress&cs=tinysrgb&w=800", "Great Deal"));
        products.add(new Product("Denim Jacket Classic Fit", "UrbanThread", "Fashion", 1599, 3499, 4.2, 4980, 110, "Stretch denim, button closure. Denim Jacket Classic Fit - a popular Fashion pick on ShopKart with quality checks, easy returns and fast delivery.", "Stretch denim, button closure", "https://images.pexels.com/photos/6770027/pexels-photo-6770027.jpeg?auto=compress&cs=tinysrgb&w=800", ""));
        return products;
    }

    /**
     * Idempotent image migration: products seeded by an older version point
     * at local "/products/..." placeholder images. When the seed list above
     * carries a real image URL for a product with the same name, copy it
     * over so an existing MySQL database gets the real photos on restart.
     * Products whose image was changed by an admin are left untouched.
     */
    private static void migrateOldProductImages(ProductRepository productRepository,
                                                List<Product> seedProducts) {
        Map<String, String> seedImageByName = seedProducts.stream()
                .collect(Collectors.toMap(
                        product -> product.getName().toLowerCase(Locale.ROOT),
                        Product::getImageUrl,
                        (first, second) -> first));
        List<Product> changed = new ArrayList<>();
        for (Product existing : productRepository.findAll()) {
            String imageUrl = existing.getImageUrl();
            if (imageUrl == null || !imageUrl.startsWith("/products/") || existing.getName() == null) {
                continue;
            }
            String seedImage = seedImageByName.get(existing.getName().toLowerCase(Locale.ROOT));
            if (seedImage != null && !seedImage.startsWith("/products/")
                    && !seedImage.equals(imageUrl)) {
                existing.setImageUrl(seedImage);
                changed.add(existing);
            }
        }
        if (!changed.isEmpty()) {
            productRepository.saveAll(changed);
        }
    }
}
