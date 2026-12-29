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
                categoryRepository.save(new Category("Electronics", "Best of Electronics on ShopKart", "https://images.pexels.com/photos/30909359/pexels-photo-30909359/free-photo-of-maqueta-de-pantalla-buida-del-telefon-intel-ligent-rellotge-d-auriculars-per-portar-cada-dia.jpeg?auto=compress&cs=tinysrgb&w=800"));
                categoryRepository.save(new Category("Fashion", "Best of Fashion on ShopKart", "https://cdn.shopify.com/s/files/1/0458/6117/5446/files/fashion-sneakers-on-yellow-turquoise-background-c-2023-11-27-05-34-18-utc.jpg?v=1729510486"));
                categoryRepository.save(new Category("Home & Kitchen", "Best of Home & Kitchen on ShopKart", "https://images.quince.com/2KCsCegjohDfaxgp9Go2DW/2a4fcfa8855e243c741a95b53f51d76d/Pan_Set_190682__2_.jpg?w=1600&q=90&h=2000&reqOrigin=website-ssr"));
                categoryRepository.save(new Category("Beauty", "Best of Beauty on ShopKart", "https://images.squarespace-cdn.com/content/v1/54379dc9e4b02667fff75285/1463451121420-64SYIO8E6NN9CDGO7VBF/lipstick-still-life-photography-big-close-up-cosmetics-make-up-photographer-london-3-pink.jpg?format=1500w"));
                categoryRepository.save(new Category("Sports", "Best of Sports on ShopKart", "https://d3shuj1m0xtav1.cloudfront.net/blog/covers/ai/what-sports-goods-shops-should-list-first-in-an-online-store-9b59db25f6.jpg"));
                categoryRepository.save(new Category("Books", "Best of Books on ShopKart", "https://images.squarespace-cdn.com/content/v1/676dadaad6f4690c3dd96007/44d6b7f3-658f-4384-b3c2-80f8d8523f94/stacked-books-on-wooden-desk-front-view-2023-11-27-05-03-48-utc.jpg?format=1000w"));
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
        products.add(new Product("Apple iPhone 15 (128 GB)", "Apple", "Electronics", 65999, 69900, 4.5, 12480, 45, "128 GB storage, 48MP camera, Dynamic Island, USB-C. Apple iPhone 15 (128 GB) - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "128 GB storage, 48MP camera, Dynamic Island, USB-C", "https://online.citizencard.com/discount-images/offer/get-the-apple-iphone-15-for-gbp29-99-month-with-10gb-of-data.jpg", ""));
        products.add(new Product("HP Pavilion 14 Laptop Intel Core i5", "HP", "Electronics", 54990, 72990, 4.6, 5320, 22, "Intel Core i5, 16GB RAM, 512GB SSD, backlit keyboard. HP Pavilion 14 Laptop Intel Core i5 - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "Intel Core i5, 16GB RAM, 512GB SSD, backlit keyboard", "https://www.red-dot.org/fileadmin/_processed_/1/a/csm_50-03611-2021-3_1eb91f6703.jpg", ""));
        products.add(new Product("boAt Airdopes 141 True Wireless Earbuds", "boAt", "Electronics", 1299, 4490, 4.3, 45210, 320, "42 hours playtime, ENx clear calls, low-latency gaming mode. boAt Airdopes 141 True Wireless Earbuds - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "42 hours playtime, ENx clear calls, low-latency gaming mode", "https://images-na.ssl-images-amazon.com/images/I/71q7Fb5YPJL.jpg", "Bestseller"));
        products.add(new Product("Sony BRAVIA 55 inch 4K Ultra HD Smart TV", "Sony", "Electronics", 54990, 89990, 4.7, 8910, 18, "4K Ultra HD, Google TV, Dolby Vision and Atmos, voice remote. Sony BRAVIA 55 inch 4K Ultra HD Smart TV - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "4K Ultra HD, Google TV, Dolby Vision and Atmos, voice remote", "https://images.lifestyleasia.com/wp-content/uploads/sites/7/2023/07/12175603/1-14.jpg", "Top Rated"));
        products.add(new Product("Noise ColorFit Pro 5 Smartwatch", "Noise", "Electronics", 3499, 8999, 4.2, 28750, 210, "AMOLED display, Bluetooth calling, SpO2 and heart-rate tracking. Noise ColorFit Pro 5 Smartwatch - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "AMOLED display, Bluetooth calling, SpO2 and heart-rate tracking", "https://media.tatacroma.com/Croma%20Assets/Communication/Wearable%20Devices/Images/302654_3_nyyyxf.png", "Bestseller"));
        products.add(new Product("Bewakoof Cotton Regular Fit T-Shirt (Pack of 3)", "Bewakoof", "Fashion", 899, 1999, 4.1, 19340, 500, "100% cotton, regular fit, pre-shrunk, pack of 3. Bewakoof Cotton Regular Fit T-Shirt (Pack of 3) - a popular Fashion pick on ShopKart with quality checks, easy returns and fast delivery.", "100% cotton, regular fit, pre-shrunk, pack of 3", "https://images.bewakoof.com/original/men-s-half-sleeve-t-shirt-pack-of-3-black-blue-white-325725-1655930056-1.jpg", "Great Deal"));
        products.add(new Product("Nike Revolution 7 Running Shoes", "Nike", "Fashion", 3595, 4995, 4.4, 11230, 180, "Lightweight mesh upper, cushioned foam midsole. Nike Revolution 7 Running Shoes - a popular Fashion pick on ShopKart with quality checks, easy returns and fast delivery.", "Lightweight mesh upper, cushioned foam midsole", "https://static.nike.com/a/images/t_web_pdp_936_v2/f_auto,u_9ddf04c7-2a9a-4d76-add1-d15af8f0263d,c_scale,fl_relative,w_1.0,h_1.0,fl_layer_apply/cd6dd402-923f-4db1-8b88-54ca099531b1/NIKE+REVOLUTION+7.png", "Great Deal"));
        products.add(new Product("AND Women Floral Summer Dress", "AND", "Fashion", 1299, 2999, 4.3, 7640, 140, "Breathable fabric, floral print, knee length. AND Women Floral Summer Dress - a popular Fashion pick on ShopKart with quality checks, easy returns and fast delivery.", "Breathable fabric, floral print, knee length", "https://assets.myntassets.com/h_200,w_200,c_fill,g_auto/h_1440,q_75,w_1080/v1/assets/images/2024/OCTOBER/14/z0H3F8Ak_b687d56eadc2478d867e0c8fd907d4f2.jpg", "Great Deal"));
        products.add(new Product("WildHorn Leather Wallet RFID Protected", "WildHorn", "Fashion", 599, 1499, 4.5, 22100, 400, "Genuine leather, RFID protection, 8 card slots. WildHorn Leather Wallet RFID Protected - a popular Fashion pick on ShopKart with quality checks, easy returns and fast delivery.", "Genuine leather, RFID protection, 8 card slots", "https://m.media-amazon.com/images/I/912ZGIQ-36L.jpg", "Bestseller"));
        products.add(new Product("Prestige Non-Stick Cookware Set (5 Piece)", "Prestige", "Home & Kitchen", 2499, 5999, 4.4, 9870, 95, "Induction base, PFOA-free non-stick coating, 5 pieces. Prestige Non-Stick Cookware Set (5 Piece) - a popular Home & Kitchen pick on ShopKart with quality checks, easy returns and fast delivery.", "Induction base, PFOA-free non-stick coating, 5 pieces", "https://www.homestoreandmore.ie/dw/image/v2/BCBN_PRD/on/demandware.static/-/Sites-master/default/images/Prestige-9x-Stronger-5-Piece-Cookware-Set-saucepan-sets-132218-hi-res-0.jpg", "Great Deal"));
        products.add(new Product("Pigeon Healthifry 4.2L Digital Air Fryer", "Pigeon", "Home & Kitchen", 5999, 11999, 4.6, 15420, 60, "4.2L capacity, digital touch panel, 85% less oil. Pigeon Healthifry 4.2L Digital Air Fryer - a popular Home & Kitchen pick on ShopKart with quality checks, easy returns and fast delivery.", "4.2L capacity, digital touch panel, 85% less oil", "https://rukmini1.flixcart.com/image/1200/1200/xif0q/air-fryer/v/p/d/green-4-2-1200-digital-air-fryer-4-2l-pegion-enriched-transparent-original-imah48fkassc6kw7.png?q=70", ""));
        products.add(new Product("Bombay Dyeing Cotton Bedsheet King Size", "Bombay Dyeing", "Home & Kitchen", 999, 2499, 4.2, 13450, 260, "180 TC cotton, king size, 2 pillow covers. Bombay Dyeing Cotton Bedsheet King Size - a popular Home & Kitchen pick on ShopKart with quality checks, easy returns and fast delivery.", "180 TC cotton, king size, 2 pillow covers", "https://assets.myntassets.com/assets/images/20395002/2022/10/14/e781a76c-bae7-460a-8716-12eaba2ca1111665733458299BOMBAYDYEINGBlueWhiteGeometric180TCKingBedsheetwith2PillowCo1.jpg", "Great Deal"));
        products.add(new Product("Green Soul Ergonomic Office Chair", "Green Soul", "Home & Kitchen", 8999, 18999, 4.5, 4320, 35, "Lumbar support, adjustable armrests, breathable mesh back. Green Soul Ergonomic Office Chair - a popular Home & Kitchen pick on ShopKart with quality checks, easy returns and fast delivery.", "Lumbar support, adjustable armrests, breathable mesh back", "https://m.media-amazon.com/images/I/81Jzxw-CVhL.jpg", ""));
        products.add(new Product("Minimalist Vitamin C Face Serum 30ml", "Minimalist", "Beauty", 499, 999, 4.3, 31200, 600, "10% vitamin C, fragrance-free, dermatologist tested. Minimalist Vitamin C Face Serum 30ml - a popular Beauty pick on ShopKart with quality checks, easy returns and fast delivery.", "10% vitamin C, fragrance-free, dermatologist tested", "https://assets.myntassets.com/h_720,q_90,w_540/v1/assets/images/27955566/2024/3/1/529bd56b-76cd-41c6-b4ac-bcfafe85be5d1709272145042MinimalistVitaminC10FaceSerumforForBrighterGlowingHealthyLoo1.jpg", "Bestseller"));
        products.add(new Product("Lakmé Matte Lipstick Set of 6", "Lakmé", "Beauty", 699, 1499, 4.1, 8760, 350, "Matte finish, long lasting, set of 6 shades. Lakmé Matte Lipstick Set of 6 - a popular Beauty pick on ShopKart with quality checks, easy returns and fast delivery.", "Matte finish, long lasting, set of 6 shades", "https://www.dealhub.pk/storage/product-image/638_dealhub.pk_413768_id_192.jpg", ""));
        products.add(new Product("Philips ThermoProtect Hair Dryer 2100W", "Philips", "Beauty", 1499, 3499, 4.4, 6540, 120, "ThermoProtect temperature setting, cool shot, foldable handle. Philips ThermoProtect Hair Dryer 2100W - a popular Beauty pick on ShopKart with quality checks, easy returns and fast delivery.", "ThermoProtect temperature setting, cool shot, foldable handle", "https://m.media-amazon.com/images/I/61PiNyzXQfL._AC_SL3840_.jpg", "Great Deal"));
        products.add(new Product("Boldfit Yoga Mat 6mm Anti-Skid", "Boldfit", "Sports", 699, 1799, 4.3, 17890, 300, "6mm extra-thick cushioning, anti-skid surface, carry strap. Boldfit Yoga Mat 6mm Anti-Skid - a popular Sports pick on ShopKart with quality checks, easy returns and fast delivery.", "6mm extra-thick cushioning, anti-skid surface, carry strap", "https://m.media-amazon.com/images/I/617ETkZVl2L._SL1500_.jpg", "Great Deal"));
        products.add(new Product("Kore Adjustable Dumbbell Set 20kg", "Kore", "Sports", 2999, 5999, 4.6, 5430, 70, "Adjustable cast-iron plates up to 20kg, chrome handles. Kore Adjustable Dumbbell Set 20kg - a popular Sports pick on ShopKart with quality checks, easy returns and fast delivery.", "Adjustable cast-iron plates up to 20kg, chrome handles", "https://m.media-amazon.com/images/I/811ZHNca4EL._AC_SL3840_.jpg", ""));
        products.add(new Product("SG English Willow Cricket Bat", "SG", "Sports", 4499, 8999, 4.7, 3210, 40, "English willow, knocked-in, full-size short handle. SG English Willow Cricket Bat - a popular Sports pick on ShopKart with quality checks, easy returns and fast delivery.", "English willow, knocked-in, full-size short handle", "https://shop.teamsg.in/cdn/shop/files/01_fc48ba8d-09a8-404d-8327-004a9f275173.jpg?v=1786957453&width=1680", "Top Rated"));
        products.add(new Product("Atomic Habits by James Clear (Paperback)", "Penguin", "Books", 499, 799, 4.8, 45670, 800, "Bestseller by James Clear - tiny changes, remarkable results. Atomic Habits by James Clear (Paperback) - a popular Books pick on ShopKart with quality checks, easy returns and fast delivery.", "Bestseller by James Clear - tiny changes, remarkable results", "https://m.media-amazon.com/images/I/61M6KzUbf7L._AC_UF1000,1000_QL80_.jpg", "Bestseller"));
        products.add(new Product("The Psychology of Money by Morgan Housel", "Jaico", "Books", 399, 599, 4.7, 28900, 650, "Timeless lessons on wealth, greed and happiness by Morgan Housel. The Psychology of Money by Morgan Housel - a popular Books pick on ShopKart with quality checks, easy returns and fast delivery.", "Timeless lessons on wealth, greed and happiness by Morgan Housel", "https://www.midlandbookshop.com/s/607fe93d7eafcac1f2c73ea4/60b649f9c105016f922d4b08/81cpdacjjcl-640x640.jpg", "Bestseller"));
        products.add(new Product("JBL Flip 6 Bluetooth Speaker", "JBL", "Electronics", 8999, 11999, 4.4, 14230, 160, "JBL PartyBoost, IP67 waterproof, 12 hours playtime. JBL Flip 6 Bluetooth Speaker - a popular Electronics pick on ShopKart with quality checks, easy returns and fast delivery.", "JBL PartyBoost, IP67 waterproof, 12 hours playtime", "https://content.abt.com/image.php/c219db7905fb95f1bf5d2dfc4eb73588?image=/images/products/BDP_Images/JBL-Flip-6-Black-Portable-Waterproof-Speaker-JBLFLIP6BLKAM-Front-View.jpg&ck=2", "Great Deal"));
        products.add(new Product("Philips HL7756 Mixer Grinder 750W (3 Jars)", "Philips", "Home & Kitchen", 3299, 7499, 4.5, 7650, 85, "750W motor, 3 stainless-steel jars, 2-year warranty. Philips HL7756 Mixer Grinder 750W (3 Jars) - a popular Home & Kitchen pick on ShopKart with quality checks, easy returns and fast delivery.", "750W motor, 3 stainless-steel jars, 2-year warranty", "https://rukminim2.flixcart.com/image/1600/2130/xif0q/mixer-grinder-juicer/r/7/i/hl7756-03-philips-original-imaheqngksjezgyw.jpeg?q=80", "Great Deal"));
        products.add(new Product("Levi's Denim Jacket Classic Fit", "Levi's", "Fashion", 2799, 4999, 4.2, 4980, 110, "Classic fit, stretch denim, button closure. Levi's Denim Jacket Classic Fit - a popular Fashion pick on ShopKart with quality checks, easy returns and fast delivery.", "Classic fit, stretch denim, button closure", "https://merci-merci.com/cdn/shop/files/Levis_A17430176_Veste_Seule_e687ae6b-eb80-474b-9090-f27ba1217984.jpg?v=1792414664&width=1080", ""));
        for (int i = 0; i < products.size() && i < ProductSpecifications.SPECS.length; i++) {
            products.get(i).setSpecifications(ProductSpecifications.SPECS[i]);
        }
        return products;
    }

    /**
     * Upsert migration, run on every start so a database seeded by an older
     * version picks up the canonical catalog instead of hiding it behind
     * "seed only if empty". For each of the 24 seed products, in order:
     * match the existing row by id (1-24), else by canonical name, else by
     * the seed imageUrl (which identifies a row seeded by an older version
     * even if its name/brand differ); then update name, brand, price, mrp,
     * highlights, description and imageUrl (so existing Ecommerce rows 1-24
     * pick up the current matching product photo/name/brand on restart), preserving the row's category,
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
            match.setSpecifications(seed.getSpecifications());
            toSave.add(match);
        }
        productRepository.saveAll(toSave);
    }
}
