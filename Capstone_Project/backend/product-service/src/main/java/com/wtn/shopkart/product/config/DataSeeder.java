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

@Configuration
public class DataSeeder {

    @Bean
    public CommandLineRunner seedCatalog(ProductRepository productRepository,
                                         CategoryRepository categoryRepository,
                                         ReviewRepository reviewRepository) {
        return args -> {
            if (categoryRepository.count() == 0) {
                categoryRepository.save(new Category("Electronics", "Best of Electronics on ShopKart", ""));
                categoryRepository.save(new Category("Fashion", "Best of Fashion on ShopKart", ""));
                categoryRepository.save(new Category("Home & Kitchen", "Best of Home & Kitchen on ShopKart", ""));
                categoryRepository.save(new Category("Beauty", "Best of Beauty on ShopKart", ""));
                categoryRepository.save(new Category("Sports", "Best of Sports on ShopKart", ""));
                categoryRepository.save(new Category("Books", "Best of Books on ShopKart", ""));
            }
            if (productRepository.count() == 0) {
                List<Product> products = new ArrayList<>();
                products.add(new Product("Nova X5 Pro Smartphone 5G", "Nova", "Electronics", 24999, 32999, 4.5, 12480, 45, "8GB RAM, 256GB storage, 108MP camera. Nova X5 Pro Smartphone 5G - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "8GB RAM, 256GB storage, 108MP camera", "/products/p1.svg", ""));
                products.add(new Product("AeroBook 14 Laptop Intel i5", "AeroBook", "Electronics", 54990, 72990, 4.6, 5320, 22, "16GB RAM, 512GB SSD, backlit keyboard. AeroBook 14 Laptop Intel i5 - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "16GB RAM, 512GB SSD, backlit keyboard", "/products/p2.svg", ""));
                products.add(new Product("SoundWave Wireless Earbuds", "SoundWave", "Electronics", 1999, 4999, 4.3, 45210, 320, "36h playtime, ENC calls, fast charge. SoundWave Wireless Earbuds - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "36h playtime, ENC calls, fast charge", "/products/p3.svg", "Bestseller"));
                products.add(new Product("VisionMax 55 inch 4K Smart TV", "VisionMax", "Electronics", 38999, 64999, 4.7, 8910, 18, "Dolby Vision, hands-free voice. VisionMax 55 inch 4K Smart TV - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "Dolby Vision, hands-free voice", "/products/p4.svg", "Top Rated"));
                products.add(new Product("PulseFit Smartwatch Series 8", "PulseFit", "Electronics", 3499, 8999, 4.2, 28750, 210, "AMOLED, SpO2, Bluetooth calling. PulseFit Smartwatch Series 8 - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "AMOLED, SpO2, Bluetooth calling", "/products/p5.svg", "Bestseller"));
                products.add(new Product("Cotton Regular Fit T-Shirt Pack of 3", "UrbanThread", "Fashion", 899, 1999, 4.1, 19340, 500, "100% cotton, pre-shrunk. Cotton Regular Fit T-Shirt Pack of 3 - a popular Fashion pick on ShopKart with quality checks, easy returns and fast delivery.", "100% cotton, pre-shrunk", "/products/p6.svg", "Great Deal"));
                products.add(new Product("Running Shoes FlexRun", "StrideX", "Fashion", 1799, 3999, 4.4, 11230, 180, "Lightweight mesh, cushioned sole. Running Shoes FlexRun - a popular Fashion pick on ShopKart with quality checks, easy returns and fast delivery.", "Lightweight mesh, cushioned sole", "/products/p7.svg", "Great Deal"));
                products.add(new Product("Women Floral Summer Dress", "UrbanThread", "Fashion", 1299, 2999, 4.3, 7640, 140, "Breathable rayon, knee length. Women Floral Summer Dress - a popular Fashion pick on ShopKart with quality checks, easy returns and fast delivery.", "Breathable rayon, knee length", "/products/p8.svg", "Great Deal"));
                products.add(new Product("Leather Wallet RFID Protected", "CraftLine", "Fashion", 599, 1499, 4.5, 22100, 400, "Genuine leather, 8 card slots. Leather Wallet RFID Protected - a popular Fashion pick on ShopKart with quality checks, easy returns and fast delivery.", "Genuine leather, 8 card slots", "/products/p9.svg", "Bestseller"));
                products.add(new Product("Non-Stick Cookware Set 5 Piece", "KitchenPro", "Home & Kitchen", 2499, 5999, 4.4, 9870, 95, "Induction base, PFOA free. Non-Stick Cookware Set 5 Piece - a popular Home & Kitchen pick on ShopKart with quality checks, easy returns and fast delivery.", "Induction base, PFOA free", "/products/p10.svg", "Great Deal"));
                products.add(new Product("Air Fryer 5.5L Digital", "KitchenPro", "Home & Kitchen", 5999, 11999, 4.6, 15420, 60, "85% less oil, 8 presets. Air Fryer 5.5L Digital - a popular Home & Kitchen pick on ShopKart with quality checks, easy returns and fast delivery.", "85% less oil, 8 presets", "/products/p11.svg", ""));
                products.add(new Product("Cotton Bedsheet King Size", "HomeNest", "Home & Kitchen", 999, 2499, 4.2, 13450, 260, "144 TC, 2 pillow covers. Cotton Bedsheet King Size - a popular Home & Kitchen pick on ShopKart with quality checks, easy returns and fast delivery.", "144 TC, 2 pillow covers", "/products/p12.svg", "Great Deal"));
                products.add(new Product("Ergonomic Office Chair", "HomeNest", "Home & Kitchen", 8999, 18999, 4.5, 4320, 35, "Lumbar support, adjustable arms. Ergonomic Office Chair - a popular Home & Kitchen pick on ShopKart with quality checks, easy returns and fast delivery.", "Lumbar support, adjustable arms", "/products/p13.svg", ""));
                products.add(new Product("Vitamin C Face Serum 30ml", "GlowSkin", "Beauty", 499, 999, 4.3, 31200, 600, "15% vitamin C, dermat tested. Vitamin C Face Serum 30ml - a popular Beauty pick on ShopKart with quality checks, easy returns and fast delivery.", "15% vitamin C, dermat tested", "/products/p14.svg", "Bestseller"));
                products.add(new Product("Matte Lipstick Set of 6", "GlowSkin", "Beauty", 699, 1499, 4.1, 8760, 350, "Long lasting, smudge proof. Matte Lipstick Set of 6 - a popular Beauty pick on ShopKart with quality checks, easy returns and fast delivery.", "Long lasting, smudge proof", "/products/p15.svg", ""));
                products.add(new Product("Hair Dryer 1800W Ionic", "StylePro", "Beauty", 1499, 3499, 4.4, 6540, 120, "Cool shot, foldable handle. Hair Dryer 1800W Ionic - a popular Beauty pick on ShopKart with quality checks, easy returns and fast delivery.", "Cool shot, foldable handle", "/products/p16.svg", "Great Deal"));
                products.add(new Product("Yoga Mat 6mm Anti-Skid", "FlexFit", "Sports", 699, 1799, 4.3, 17890, 300, "Extra thick, carry strap. Yoga Mat 6mm Anti-Skid - a popular Sports pick on ShopKart with quality checks, easy returns and fast delivery.", "Extra thick, carry strap", "/products/p17.svg", "Great Deal"));
                products.add(new Product("Adjustable Dumbbell Set 20kg", "FlexFit", "Sports", 2999, 5999, 4.6, 5430, 70, "Cast iron plates, chrome handles. Adjustable Dumbbell Set 20kg - a popular Sports pick on ShopKart with quality checks, easy returns and fast delivery.", "Cast iron plates, chrome handles", "/products/p18.svg", ""));
                products.add(new Product("Cricket Bat English Willow", "StrideX", "Sports", 4499, 8999, 4.7, 3210, 40, "Grade 1 willow, knocked-in. Cricket Bat English Willow - a popular Sports pick on ShopKart with quality checks, easy returns and fast delivery.", "Grade 1 willow, knocked-in", "/products/p19.svg", "Top Rated"));
                products.add(new Product("Atomic Habits Paperback", "Penguin", "Books", 499, 799, 4.8, 45670, 800, "Bestseller, tiny changes remarkable results. Atomic Habits Paperback - a popular Books pick on ShopKart with quality checks, easy returns and fast delivery.", "Bestseller, tiny changes remarkable results", "/products/p20.svg", "Bestseller"));
                products.add(new Product("The Psychology of Money", "Jaico", "Books", 399, 599, 4.7, 28900, 650, "Timeless lessons on wealth. The Psychology of Money - a popular Books pick on ShopKart with quality checks, easy returns and fast delivery.", "Timeless lessons on wealth", "/products/p21.svg", "Bestseller"));
                products.add(new Product("Bluetooth Speaker BoomBox", "SoundWave", "Electronics", 2799, 6999, 4.4, 14230, 160, "24W, IPX7, 18h battery. Bluetooth Speaker BoomBox - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "24W, IPX7, 18h battery", "/products/p22.svg", "Great Deal"));
                products.add(new Product("Mixer Grinder 750W 3 Jars", "KitchenPro", "Home & Kitchen", 3299, 7499, 4.5, 7650, 85, "Stainless jars, 2yr warranty. Mixer Grinder 750W 3 Jars - a popular Home & Kitchen pick on ShopKart with quality checks, easy returns and fast delivery.", "Stainless jars, 2yr warranty", "/products/p23.svg", "Great Deal"));
                products.add(new Product("Denim Jacket Classic Fit", "UrbanThread", "Fashion", 1599, 3499, 4.2, 4980, 110, "Stretch denim, button closure. Denim Jacket Classic Fit - a popular Fashion pick on ShopKart with quality checks, easy returns and fast delivery.", "Stretch denim, button closure", "/products/p24.svg", ""));
                productRepository.saveAll(products);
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
}
