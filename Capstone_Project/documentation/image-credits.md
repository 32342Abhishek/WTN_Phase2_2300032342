# ShopKart Image Credits

Real matching brand product photographs on bright white/light backgrounds (Flipkart-listing style), replacing the earlier generic stock photos. Remote URLs only; no image binaries in the repo.

Every URL below was verified on 2026-12-29 with a cross-origin-referer HEAD request (`curl -fsSLI -A 'Mozilla/5.0' -H 'Accept: image/*' -H 'Referer: https://example.com/'`) returning HTTP 200 with an `image/*` content type, and the key product photos (iPhone, HP, boAt, Sony TV, Nike, Lakmé, both books, JBL) plus hero/category images were downloaded and visually checked to confirm they depict the named product on a bright background. Rejected during verification: Philips' own CDN (`images.philips.com`, 403 with cross-origin referer — hotlink-blocked), Telstra JBL image (empty reply), Biffi Levi's image (404).

Brand names (Apple, HP, boAt, Sony, Noise, Bewakoof, Nike, AND, WildHorn, Prestige, Pigeon, Bombay Dyeing, Green Soul, Minimalist, Lakmé, Philips, Boldfit, Kore, SG, JBL, Levi's) and product photos are used for this student capstone demo catalog identification only. ShopKart is an original store brand, not affiliated with Flipkart, Amazon, Myntra, or any product brand. Replace with licensed photos before any commercial use.

Renames made so the listing matches the verified photo: #11 Pigeon Air Fryer 5.5L -> Pigeon Healthifry 4.2L Digital Air Fryer; #16 Philips ThermoProtect Hair Dryer 1800W -> 2100W; #12 bedsheet highlights 144 TC -> 180 TC. Ids, categories, prices and ratings unchanged. The backend `DataSeeder` upsert migration updates name/brand/imageUrl on existing Ecommerce rows 1-24 at restart, so the new photos appear without wiping the database.

## Products

| # | Product (photo depicts this item) | Image URL | Source |
|---|---|---|---|
| 1 | Apple iPhone 15 (128 GB) — front+back, white bg | https://online.citizencard.com/discount-images/offer/get-the-apple-iphone-15-for-gbp29-99-month-with-10gb-of-data.jpg | online.citizencard.com (Carphone Warehouse offer image) |
| 2 | HP Pavilion 14 Laptop Intel Core i5 — silver, white bg | https://www.red-dot.org/fileadmin/_processed_/1/a/csm_50-03611-2021-3_1eb91f6703.jpg | red-dot.org (HP Pavilion 14 project page) |
| 3 | boAt Airdopes 141 True Wireless Earbuds — boAt logo visible, white bg | https://images-na.ssl-images-amazon.com/images/I/71q7Fb5YPJL.jpg | images-na.ssl-images-amazon.com (Amazon media) |
| 4 | Sony BRAVIA 55 inch 4K Ultra HD Smart TV — front, white bg | https://images.lifestyleasia.com/wp-content/uploads/sites/7/2023/07/12175603/1-14.jpg | images.lifestyleasia.com |
| 5 | Noise ColorFit Pro 5 Smartwatch — white bg | https://media.tatacroma.com/Croma%20Assets/Communication/Wearable%20Devices/Images/302654_3_nyyyxf.png | media.tatacroma.com (Croma product image) |
| 6 | Bewakoof Cotton Regular Fit T-Shirt (Pack of 3) — black/blue/white | https://images.bewakoof.com/original/men-s-half-sleeve-t-shirt-pack-of-3-black-blue-white-325725-1655930056-1.jpg | images.bewakoof.com (Bewakoof official CDN) |
| 7 | Nike Revolution 7 Running Shoes — side profile, light bg | https://static.nike.com/a/images/t_web_pdp_936_v2/f_auto,u_9ddf04c7-2a9a-4d76-add1-d15af8f0263d,c_scale,fl_relative,w_1.0,h_1.0,fl_layer_apply/cd6dd402-923f-4db1-8b88-54ca099531b1/NIKE+REVOLUTION+7.png | static.nike.com (Nike official CDN) |
| 8 | AND Women Floral Summer Dress — model shot | https://assets.myntassets.com/h_200,w_200,c_fill,g_auto/h_1440,q_75,w_1080/v1/assets/images/2024/OCTOBER/14/z0H3F8Ak_b687d56eadc2478d867e0c8fd907d4f2.jpg | assets.myntassets.com (Myntra, AND listing) |
| 9 | WildHorn Leather Wallet RFID Protected — WildHorn emblem visible | https://m.media-amazon.com/images/I/912ZGIQ-36L.jpg | m.media-amazon.com (Amazon media) |
| 10 | Prestige Non-Stick Cookware Set (5 Piece) | https://www.homestoreandmore.ie/dw/image/v2/BCBN_PRD/on/demandware.static/-/Sites-master/default/images/Prestige-9x-Stronger-5-Piece-Cookware-Set-saucepan-sets-132218-hi-res-0.jpg | homestoreandmore.ie (Prestige 5-piece listing) |
| 11 | Pigeon Healthifry 4.2L Digital Air Fryer — renamed from 5.5L to match photo | https://rukmini1.flixcart.com/image/1200/1200/xif0q/air-fryer/v/p/d/green-4-2-1200-digital-air-fryer-4-2l-pegion-enriched-transparent-original-imah48fkassc6kw7.png?q=70 | rukmini1.flixcart.com (Flipkart media) |
| 12 | Bombay Dyeing Cotton Bedsheet King Size — 180 TC in photo, highlights updated | https://assets.myntassets.com/assets/images/20395002/2022/10/14/e781a76c-bae7-460a-8716-12eaba2ca1111665733458299BOMBAYDYEINGBlueWhiteGeometric180TCKingBedsheetwith2PillowCo1.jpg | assets.myntassets.com (Myntra, Bombay Dyeing listing) |
| 13 | Green Soul Ergonomic Office Chair — front view | https://m.media-amazon.com/images/I/81Jzxw-CVhL.jpg | m.media-amazon.com (Amazon media) |
| 14 | Minimalist Vitamin C Face Serum 30ml — Minimalist label visible | https://assets.myntassets.com/h_720,q_90,w_540/v1/assets/images/27955566/2024/3/1/529bd56b-76cd-41c6-b4ac-bcfafe85be5d1709272145042MinimalistVitaminC10FaceSerumforForBrighterGlowingHealthyLoo1.jpg | assets.myntassets.com (Myntra, Minimalist listing) |
| 15 | Lakmé Matte Lipstick Set of 6 — six shades, LAKMÉ branding | https://www.dealhub.pk/storage/product-image/638_dealhub.pk_413768_id_192.jpg | dealhub.pk (Lakme pack-of-6 listing) |
| 16 | Philips ThermoProtect Hair Dryer 2100W — renamed from 1800W to match photo | https://m.media-amazon.com/images/I/61PiNyzXQfL._AC_SL3840_.jpg | m.media-amazon.com (Amazon media) |
| 17 | Boldfit Yoga Mat 6mm Anti-Skid — BOLDFIT branding visible | https://m.media-amazon.com/images/I/617ETkZVl2L._SL1500_.jpg | m.media-amazon.com (Amazon media) |
| 18 | Kore Adjustable Dumbbell Set 20kg — KORE FITNESS branding visible | https://m.media-amazon.com/images/I/811ZHNca4EL._AC_SL3840_.jpg | m.media-amazon.com (Amazon media) |
| 19 | SG English Willow Cricket Bat — SG logo visible | https://shop.teamsg.in/cdn/shop/files/01_fc48ba8d-09a8-404d-8327-004a9f275173.jpg?v=1786957453&width=1680 | shop.teamsg.in (SG official store CDN) |
| 20 | Atomic Habits by James Clear (Paperback) — actual cover | https://m.media-amazon.com/images/I/61M6KzUbf7L._AC_UF1000,1000_QL80_.jpg | m.media-amazon.com (Amazon media) |
| 21 | The Psychology of Money by Morgan Housel — actual cover | https://www.midlandbookshop.com/s/607fe93d7eafcac1f2c73ea4/60b649f9c105016f922d4b08/81cpdacjjcl-640x640.jpg | midlandbookshop.com |
| 22 | JBL Flip 6 Bluetooth Speaker — front, white bg (+ verified side angle in extraViews) | https://content.abt.com/image.php/c219db7905fb95f1bf5d2dfc4eb73588?image=/images/products/BDP_Images/JBL-Flip-6-Black-Portable-Waterproof-Speaker-JBLFLIP6BLKAM-Front-View.jpg&ck=2 | content.abt.com / ar.huemenar.com (JBL asset) |
| 23 | Philips HL7756 Mixer Grinder 750W (3 Jars) — pink HL7756, PHILIPS visible | https://rukminim2.flixcart.com/image/1600/2130/xif0q/mixer-grinder-juicer/r/7/i/hl7756-03-philips-original-imaheqngksjezgyw.jpeg?q=80 | rukminim2.flixcart.com (Flipkart media) |
| 24 | Levi's Denim Jacket Classic Fit — trucker jacket, light bg | https://merci-merci.com/cdn/shop/files/Levis_A17430176_Veste_Seule_e687ae6b-eb80-474b-9090-f27ba1217984.jpg?v=1792414664&width=1080 | merci-merci.com (Shopify CDN, Levi's listing) |

Extra 360 view: #22 JBL Flip 6 side angle — https://ar.huemenar.com/media/assets/jbl/flip-6/black/poster.png (ar.huemenar.com, JBL asset). All earlier mismatched extra views were removed; other products rotate via CSS transforms of the main photo.

## Categories (bright, instantly recognisable product shots)

| Category | Image URL | Source |
|---|---|---|
| Electronics — smartphone, smartwatch, earbuds on light bg | https://images.pexels.com/photos/30909359/pexels-photo-30909359/free-photo-of-maqueta-de-pantalla-buida-del-telefon-intel-ligent-rellotge-d-auriculars-per-portar-cada-dia.jpeg?auto=compress&cs=tinysrgb&w=800 | images.pexels.com |
| Fashion — sneakers on bright yellow/teal bg | https://cdn.shopify.com/s/files/1/0458/6117/5446/files/fashion-sneakers-on-yellow-turquoise-background-c-2023-11-27-05-34-18-utc.jpg?v=1729510486 | cdn.shopify.com |
| Home & Kitchen — cookware set on white bg | https://images.quince.com/2KCsCegjohDfaxgp9Go2DW/2a4fcfa8855e243c741a95b53f51d76d/Pan_Set_190682__2_.jpg?w=1600&q=90&h=2000&reqOrigin=website-ssr | images.quince.com |
| Beauty — pink lipstick close-up on pink bg | https://images.squarespace-cdn.com/content/v1/54379dc9e4b02667fff75285/1463451121420-64SYIO8E6NN9CDGO7VBF/lipstick-still-life-photography-big-close-up-cosmetics-make-up-photographer-london-3-pink.jpg?format=1500w | images.squarespace-cdn.com |
| Sports — cricket bat, ball and stumps on bright yellow bg | https://d3shuj1m0xtav1.cloudfront.net/blog/covers/ai/what-sports-goods-shops-should-list-first-in-an-online-store-9b59db25f6.jpg | d3shuj1m0xtav1.cloudfront.net |
| Books — colourful book stack on bright blue bg | https://images.squarespace-cdn.com/content/v1/676dadaad6f4690c3dd96007/44d6b7f3-658f-4384-b3c2-80f8d8523f94/stacked-books-on-wooden-desk-front-view-2023-11-27-05-03-48-utc.jpg?format=1000w | images.squarespace-cdn.com |

## Hero banners (bright, product-focused, sale-banner style)

| Banner | Image URL | Source |
|---|---|---|
| Hero 1 — smartphone + headphones flat lay on bright yellow bg | https://static.vecteezy.com/system/resources/previews/048/634/529/non_2x/mobile-device-mockup-with-screen-and-headphones-on-lemon-background-free-photo.jpg | static.vecteezy.com |
| Hero 2 — fashion shopping bags, bright blue bg (700px source, softest of the four) | https://img.myloview.se/affischer/ung-beautfiul-rodharig-tjej-med-pasar-700-114043124.jpg | img.myloview.se |
| Hero 3 — Sony headphones on pastel yellow/pink bg | https://next-media.elkjop.com/resource/blob/6243582/4b3f1e10754cdc497d881d977f6ac26c/sony-wh-ch520-superb-sound-data.jpg?w=3840&q=75 | next-media.elkjop.com |
| Hero 4 — headphones lifestyle, bright daylight | https://www.boundlessnetwork.com/hs-fs/hubfs/headphones%20BL%20moment.jpg?width=1920&name=headphones%20BL%20moment.jpg | boundlessnetwork.com |
