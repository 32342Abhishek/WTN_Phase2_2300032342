// Full product specifications for the 24 seeded real-brand products.
// Shape: { about, keyFeatures:[{icon,label,value}],
//          groups:[{title, rows:[[label, value], ...]}] }
// The same JSON is stored in the backend product_products.specifications
// column (seeded by DataSeeder) and merged here as a fallback so existing
// database rows / offline mode still show complete specifications.
// Values are the manufacturers' published specs for the named model;
// where a variant detail is not fixed (colour, size, exact generation)
// the wording stays generic instead of inventing a claim.
const S = (about, keyFeatures, groups) => ({
  about,
  keyFeatures: keyFeatures.map(([icon, label, value]) => ({ icon, label, value })),
  groups: groups.map(([title, rows]) => ({ title, rows })),
});

export const productSpecs = {
  1: S(
    'Apple iPhone 15 with Dynamic Island, a 48MP main camera and USB-C. The colour-infused glass back and contoured aluminium frame feel light in hand, while the A16 Bionic chip keeps apps, games and camera processing fast all day.',
    [['monitor', 'Display', '6.1" Super Retina XDR OLED'], ['camera', 'Camera', '48MP + 12MP rear, 12MP front'],
     ['cpu', 'Chip', 'Apple A16 Bionic'], ['battery', 'Battery', 'Up to 20 hrs video playback'],
     ['layers', 'Storage', '128 GB'], ['droplet', 'Water resistance', 'IP68 (6 m, 30 min)']],
    [['Display', [['Screen size', '6.1 inch (15.54 cm)'], ['Display type', 'Super Retina XDR OLED, Dynamic Island'],
      ['Resolution', '2556 x 1179 pixels, 460 ppi'], ['Refresh rate', '60 Hz'], ['Brightness', 'Up to 2000 nits peak (outdoor)'],
      ['Protection', 'Ceramic Shield front']]],
     ['Camera', [['Rear camera', '48MP main (f/1.6, sensor-shift OIS) + 12MP ultra-wide (f/2.4, 120°)'],
      ['Front camera', '12MP TrueDepth (f/1.9), autofocus'], ['Zoom', '2x optical-quality telephoto, up to 10x digital'],
      ['Video', '4K up to 60 fps, Cinematic mode, Action mode'], ['Features', 'Portrait mode, Night mode, Smart HDR 5, Photonic Engine']]],
     ['Performance & Storage', [['Processor', 'Apple A16 Bionic (6-core CPU, 5-core GPU)'], ['RAM', '6 GB'],
      ['Internal storage', '128 GB'], ['Operating system', 'iOS (upgradable to the latest iOS)']]],
     ['Battery & Charging', [['Battery', 'Built-in Li-ion, up to 20 hours video playback'],
      ['Charging port', 'USB-C (USB 2 speed)'], ['Fast charging', 'Up to 50% in around 30 min with 20W adapter (sold separately)'],
      ['Wireless charging', 'MagSafe up to 15W, Qi up to 7.5W']]],
     ['Connectivity & SIM', [['SIM', 'Dual SIM: nano-SIM + eSIM'], ['Network', '5G, Gigabit LTE, Wi-Fi 6, Bluetooth 5.3, NFC'],
      ['Location', 'GPS, GLONASS, Galileo, QZSS, BeiDou'], ['Security', 'Face ID']]],
     ['Body & Warranty', [['Dimensions', '147.6 x 71.6 x 7.8 mm'], ['Weight', '171 g'],
      ['Build', 'Aluminium frame, colour-infused glass back'], ['Water resistance', 'IP68, up to 6 m for 30 minutes'],
      ['In the box', 'iPhone 15, USB-C charge cable, documentation'], ['Warranty', '1 year Apple limited warranty']]]]),
  2: S(
    'HP Pavilion 14 is a slim everyday laptop for work, study and entertainment, with an Intel Core i5 processor, 16 GB RAM, a fast 512 GB SSD and a backlit keyboard for late-night typing.',
    [['cpu', 'Processor', 'Intel Core i5'], ['layers', 'RAM / Storage', '16 GB RAM, 512 GB SSD'],
     ['monitor', 'Display', '14" Full HD IPS'], ['battery', 'Battery', 'Up to 8 hours'],
     ['bolt', 'Graphics', 'Intel Iris Xe'], ['shield', 'Warranty', '1 year HP warranty']],
    [['Performance', [['Processor', 'Intel Core i5 (latest available generation)'], ['RAM', '16 GB DDR4, dual channel'],
      ['Storage', '512 GB PCIe NVMe SSD'], ['Graphics', 'Intel Iris Xe integrated graphics'],
      ['Operating system', 'Windows 11 Home, Microsoft Office trial included']]],
     ['Display & Audio', [['Screen', '14 inch Full HD (1920 x 1080) IPS, anti-glare'], ['Brightness', '250 nits, micro-edge bezels'],
      ['Audio', 'Dual speakers tuned by B&O / HP Audio Boost'], ['Webcam', 'HP True Vision HD camera with privacy shutter']]],
     ['Battery & Body', [['Battery', '3-cell Li-ion, up to 8 hours mixed use'], ['Fast charge', 'Around 50% in 45 minutes'],
      ['Weight', 'Approx. 1.4 kg'], ['Keyboard', 'Backlit, full-size'], ['Fingerprint reader', 'Yes (on select variants)']]],
     ['Ports & Connectivity', [['Ports', 'USB-C, 2 x USB-A, HDMI, headphone/mic combo, SD card reader'],
      ['Wireless', 'Wi-Fi 6, Bluetooth 5'], ['Warranty', '1 year onsite HP warranty']]]]),
  3: S(
    'boAt Airdopes 141 true wireless earbuds with punchy bass, ENx clear-call technology and up to 42 hours of total playtime, made for music, calls and gaming on the go.',
    [['battery', 'Playtime', 'Up to 42 hrs total'], ['mic', 'Calls', 'ENx clear calls'],
     ['bolt', 'Gaming', 'Low-latency Beast Mode'], ['droplet', 'Water resistance', 'IPX4 sweat resistant'],
     ['wifi', 'Bluetooth', 'Bluetooth v5.0'], ['clock', 'Fast charge', 'ASAP Charge']],
    [['Audio', [['Driver', '8 mm dynamic drivers'], ['Sound', 'boAt Signature Sound, deep bass'],
      ['Call quality', 'ENx technology with quad mics'], ['Latency', 'Beast Mode low latency for gaming']]],
     ['Battery', [['Playtime', 'Up to 42 hours total with charging case'], ['Earbuds', 'Up to 6 hours per charge'],
      ['Charging', 'USB Type-C, ASAP fast charge'], ['Case', 'Pocket-size charging case with LED indicator']]],
     ['Design & Connectivity', [['Bluetooth', 'v5.0, 10 m range'], ['Water resistance', 'IPX4, splash and sweat resistant'],
      ['Controls', 'Touch controls for music, calls and voice assistant'], ['Weight', 'Lightweight in-ear fit'],
      ['Warranty', '1 year boAt warranty']]]]),
  4: S(
    'Sony BRAVIA 55 inch 4K Ultra HD Smart TV with a powerful 4K HDR processor, Dolby Vision and Dolby Atmos, and Google TV for movies, shows and live sports in rich, lifelike detail.',
    [['monitor', 'Display', '55" 4K Ultra HD (3840 x 2160)'], ['sparkles', 'HDR', 'Dolby Vision, HDR10, HLG'],
     ['wifi', 'Smart TV', 'Google TV, voice control'], ['mic', 'Audio', 'Dolby Atmos speakers'],
     ['bolt', 'Processor', '4K HDR Processor X1'], ['shield', 'Warranty', '1 year Sony warranty']],
    [['Display', [['Screen size', '55 inch (139 cm)'], ['Resolution', '4K Ultra HD 3840 x 2160'],
      ['Panel', 'LED, direct-lit with frame dimming'], ['Refresh rate', '60 Hz'],
      ['HDR', 'Dolby Vision, HDR10, HLG'], ['Picture features', '4K X-Reality PRO upscaling, Motionflow XR, Live Colour']]],
     ['Audio', [['Output', '20W, 2 channel full-range speakers'], ['Formats', 'Dolby Atmos, Dolby Audio, DTS Digital Surround'],
      ['Features', 'Clear Phase, TV dialogue enhancement']]],
     ['Smart Features', [['Operating system', 'Google TV with Play Store apps'], ['Voice', 'Hands-free voice search, voice remote'],
      ['Casting', 'Chromecast built-in, Apple AirPlay 2, HomeKit'], ['Gaming', 'Auto Low Latency Mode, PS5-ready features']]],
     ['Connectivity & Body', [['HDMI', '3 x HDMI (incl. eARC/ARC)'], ['USB', '2 x USB'], ['Wireless', 'Wi-Fi, Bluetooth'],
      ['Other ports', 'Ethernet, optical audio out, headphone out'], ['In the box', 'TV, table-top stand, voice remote, batteries, power cord'],
      ['Warranty', '1 year Sony India warranty']]]]),
  5: S(
    'Noise ColorFit Pro 5 smartwatch with a bright 1.85 inch AMOLED display, Bluetooth calling and complete health tracking for heart rate, SpO2, sleep and stress.',
    [['monitor', 'Display', '1.85" AMOLED, always-on'], ['phone', 'Calling', 'Bluetooth calling'],
     ['activity', 'Health', 'Heart rate, SpO2, sleep'], ['battery', 'Battery', 'Up to 7 days'],
     ['droplet', 'Water resistance', 'IP68'], ['bolt', 'Sports', '100+ sports modes']],
    [['Display & Design', [['Screen', '1.85 inch AMOLED, 390 x 450 px, always-on'], ['Brightness', 'Up to 600 nits'],
      ['Case', 'Metallic finish, functional crown'], ['Strap', 'Silicone strap, 22 mm, interchangeable'],
      ['Watch faces', '150+ cloud watch faces']]],
     ['Health & Fitness', [['Sensors', 'Heart rate, SpO2, sleep, stress, female cycle tracking'],
      ['Sports modes', '100+ sports modes'], ['Water resistance', 'IP68 dust and water resistant']]],
     ['Battery & Connectivity', [['Battery life', 'Up to 7 days typical use, up to 2 days with calling'],
      ['Charging', 'Magnetic charger'], ['Bluetooth', 'Bluetooth calling with dial pad and recent calls'],
      ['Compatibility', 'Android and iOS, NoiseFit app'], ['Warranty', '1 year Noise warranty']]]]),
  6: S(
    'Bewakoof pack of 3 cotton regular-fit T-shirts in classic colours. Soft, breathable and pre-shrunk for everyday comfort that keeps its shape wash after wash.',
    [['shirt', 'Fabric', '100% cotton'], ['layers', 'Pack', 'Pack of 3 T-shirts'],
     ['checkCircle', 'Fit', 'Regular fit'], ['sparkles', 'Colours', 'Black, Blue, White'],
     ['ruler', 'Sizes', 'S to 3XL'], ['refresh', 'Care', 'Machine wash cold']],
    [['Product Details', [['Fabric', '100% cotton, single jersey'], ['Fit', 'Regular fit, half sleeves, round neck'],
      ['Pack contents', '3 T-shirts (Black, Blue, White)'], ['Sizes', 'S, M, L, XL, 2XL, 3XL'],
      ['Occasion', 'Casual, everyday wear']]],
     ['Care & Returns', [['Wash care', 'Machine wash cold with similar colours, do not bleach'],
      ['Shrinkage', 'Pre-shrunk, bio-washed for softness'], ['Returns', '7-day easy returns on ShopKart']]]]),
  7: S(
    'Nike Revolution 7 running shoes with a lightweight breathable mesh upper and soft foam cushioning, built for comfortable everyday runs and all-day wear.',
    [['activity', 'Use', 'Everyday running'], ['sparkles', 'Upper', 'Breathable mesh'],
     ['layers', 'Cushioning', 'Soft foam midsole'], ['ruler', 'Sizes', 'UK 6 to UK 11'],
     ['checkCircle', 'Outsole', 'Flexible traction'], ['refresh', 'Care', 'Wipe with dry cloth']],
    [['Product Details', [['Upper', 'Lightweight engineered mesh, breathable'], ['Midsole', 'Soft foam cushioning for a smooth ride'],
      ['Outsole', 'Rubber with flex grooves for natural movement'], ['Closure', 'Lace-up'], ['Sizes', 'UK 6, 7, 8, 9, 10, 11'],
      ['Weight', 'Lightweight, approx. 280 g (single shoe, UK 9)']]],
     ['Care & Returns', [['Care', 'Wipe clean with a dry cloth, air dry away from direct heat'],
      ['Returns', '7-day easy returns on ShopKart']]]]),
  8: S(
    'AND women floral summer dress in breathable fabric with a flattering knee-length silhouette, perfect for brunches, holidays and warm evenings.',
    [['shirt', 'Fabric', 'Breathable woven fabric'], ['sparkles', 'Print', 'Floral print'],
     ['ruler', 'Length', 'Knee length'], ['checkCircle', 'Fit', 'Regular fit'],
     ['layers', 'Sizes', 'XS to XL'], ['refresh', 'Care', 'Gentle machine wash']],
    [['Product Details', [['Fabric', 'Lightweight breathable woven fabric'], ['Pattern', 'All-over floral print'],
      ['Length', 'Knee length'], ['Fit', 'Regular fit with defined waist'], ['Sizes', 'XS, S, M, L, XL'],
      ['Occasion', 'Casual, brunch, holiday wear']]],
     ['Care & Returns', [['Wash care', 'Gentle machine wash cold, line dry in shade'],
      ['Returns', '7-day easy returns on ShopKart']]]]),
  9: S(
    'WildHorn genuine leather bifold wallet with RFID protection, 8 card slots and a slim profile that fits comfortably in your pocket.',
    [['shield', 'Protection', 'RFID protected'], ['layers', 'Card slots', '8 card slots'],
     ['sparkles', 'Material', 'Genuine leather'], ['box', 'Design', 'Slim bifold'],
     ['cash', 'Cash pocket', '2 currency compartments'], ['gift', 'Gift ready', 'Gift box packing']],
    [['Product Details', [['Material', 'Genuine leather with neat stitching'], ['Card slots', '8 card slots + ID window'],
      ['Cash compartments', '2 full-length currency compartments'], ['Protection', 'RFID blocking layer for contactless cards'],
      ['Design', 'Slim bifold, fits front and back pockets']]],
     ['Care & Returns', [['Care', 'Wipe with a soft dry cloth, keep away from moisture'],
      ['Returns', '7-day easy returns on ShopKart']]]]),
  10: S(
    'Prestige 5-piece non-stick cookware set with an induction-friendly base and easy-clean coating, covering everyday curries, stir-fries, dosas and more.',
    [['layers', 'Set', '5-piece cookware set'], ['sparkles', 'Coating', 'Non-stick, PFOA-free'],
     ['bolt', 'Base', 'Induction + gas friendly'], ['home', 'Use', 'Everyday Indian cooking'],
     ['refresh', 'Cleaning', 'Easy to clean'], ['shield', 'Warranty', 'Brand warranty']],
    [['Product Details', [['Set contents', '5 pieces: kadai, fry pan, tawa and pans with lids (as per pack)'],
      ['Material', 'Aluminium body with non-stick coating'], ['Coating', 'PFOA-free non-stick, low-oil cooking'],
      ['Base', 'Induction base, works on gas and induction'], ['Handles', 'Stay-cool bakelite handles']]],
     ['Care & Warranty', [['Care', 'Use wooden/silicone spatulas, wash with soft sponge'],
      ['Warranty', 'Prestige brand warranty as per pack'], ['Returns', '7-day easy returns on ShopKart']]]]),
  11: S(
    'Pigeon Healthifry 4.2L digital air fryer with 360 degree air circulation for crispy food with up to 85% less oil, and a digital touch panel with preset cooking modes.',
    [['box', 'Capacity', '4.2 L basket'], ['bolt', 'Power', '1200 W'],
     ['monitor', 'Controls', 'Digital touch panel'], ['sparkles', 'Oil', 'Up to 85% less oil'],
     ['clock', 'Timer', 'Auto shut-off timer'], ['shield', 'Warranty', '1 year warranty']],
    [['Performance', [['Capacity', '4.2 L, serves 3-4 people'], ['Power', '1200 W, 220-240 V'],
      ['Temperature', 'Adjustable up to 200°C'], ['Technology', '360 degree rapid air circulation'],
      ['Presets', 'One-touch presets for fries, chicken, baking and more']]],
     ['Design & Care', [['Panel', 'Digital touch panel with LED display'], ['Basket', 'Non-stick, removable, easy to clean'],
      ['Safety', 'Auto shut-off, cool-touch handle'], ['Warranty', '1 year Pigeon warranty']]]]),
  12: S(
    'Bombay Dyeing king-size cotton bedsheet with 180 thread count and two matching pillow covers, soft and breathable for a comfortable night of sleep.',
    [['ruler', 'Size', 'King size'], ['sparkles', 'Fabric', '100% cotton, 180 TC'],
     ['layers', 'In the pack', '1 bedsheet + 2 pillow covers'], ['checkCircle', 'Feel', 'Soft, breathable'],
     ['refresh', 'Care', 'Machine washable'], ['home', 'Use', 'Double / king bed']],
    [['Product Details', [['Size', 'King size, approx. 274 x 274 cm (108 x 108 inch)'],
      ['Fabric', '100% cotton, 180 thread count'], ['Pillow covers', '2 pillow covers, approx. 46 x 69 cm'],
      ['Pattern', 'Printed geometric design, colour-fast']]],
     ['Care & Returns', [['Wash care', 'Machine wash cold with mild detergent, dry in shade'],
      ['Returns', '7-day easy returns on ShopKart']]]]),
  13: S(
    'Green Soul ergonomic office chair with lumbar support, breathable mesh back and adjustable armrests and height, designed for long, comfortable workdays.',
    [['activity', 'Support', 'Ergonomic lumbar support'], ['sparkles', 'Back', 'Breathable mesh'],
     ['layers', 'Armrests', 'Adjustable armrests'], ['ruler', 'Height', 'Pneumatic height adjust'],
     ['checkCircle', 'Capacity', 'Up to 120 kg'], ['shield', 'Warranty', 'Brand warranty']],
    [['Comfort & Build', [['Backrest', 'Breathable mesh with adjustable lumbar support'],
      ['Seat', 'High-density moulded foam cushion'], ['Armrests', 'Height-adjustable armrests'],
      ['Mechanism', 'Tilt lock with tension control, Class-4 gas lift'], ['Base', 'Sturdy nylon base with smooth caster wheels'],
      ['Weight capacity', 'Up to 120 kg']]],
     ['Assembly & Warranty', [['Assembly', 'DIY assembly with included tools and guide'],
      ['Warranty', 'Green Soul brand warranty as per pack'], ['Returns', '7-day easy returns on ShopKart']]]]),
  14: S(
    'Minimalist 10% Vitamin C face serum for brighter, glowing skin. A lightweight, fragrance-free formula that helps fade dullness and dark spots with daily use.',
    [['droplet', 'Quantity', '30 ml'], ['sparkles', 'Active', '10% Vitamin C'],
     ['checkCircle', 'Skin type', 'All skin types'], ['shield', 'Tested', 'Dermatologist tested'],
     ['clock', 'Use', 'AM and PM daily'], ['refresh', 'Finish', 'Lightweight, non-sticky']],
    [['Product Details', [['Quantity', '30 ml dropper bottle'], ['Key ingredient', '10% Vitamin C (stable derivative)'],
      ['Skin type', 'All skin types, including sensitive'], ['Concerns', 'Dullness, dark spots, uneven tone'],
      ['Free from', 'Fragrance, essential oils, parabens']]],
     ['How to Use', [['Steps', 'Apply 2-3 drops on clean, dry skin; follow with moisturiser'],
      ['When', 'Morning and evening; always use sunscreen in the day'],
      ['Patch test', 'Patch test before first use'], ['Returns', '7-day easy returns on ShopKart']]]]),
  15: S(
    'Lakme matte lipstick set of 6 rich shades with intense colour payoff and a smooth matte finish that lasts through the day.',
    [['sparkles', 'Shades', 'Set of 6 shades'], ['checkCircle', 'Finish', 'Matte finish'],
     ['clock', 'Wear', 'Long-lasting colour'], ['droplet', 'Feel', 'Lightweight, non-drying'],
     ['gift', 'Pack', 'Gift-ready set'], ['refresh', 'Care', 'Store in a cool place']],
    [['Product Details', [['Pack contents', '6 matte lipsticks in assorted shades'], ['Finish', 'Rich matte, smudge resistant'],
      ['Texture', 'Smooth glide, lightweight feel'], ['Occasion', 'Everyday, party and festive looks']]],
     ['How to Use', [['Application', 'Apply from the centre of lips outward; layer for deeper colour'],
      ['Tip', 'Exfoliate and moisturise lips before application'], ['Returns', '7-day easy returns on ShopKart']]]]),
  16: S(
    'Philips ThermoProtect hair dryer with 2100W drying power, a temperature setting that protects hair from overheating, and a cool shot to set your style.',
    [['bolt', 'Power', '2100 W'], ['shield', 'Protection', 'ThermoProtect setting'],
     ['sparkles', 'Cool shot', 'Cool shot button'], ['layers', 'Settings', '3 heat / speed settings'],
     ['box', 'Attachment', 'Concentrator nozzle'], ['checkCircle', 'Warranty', '2 year warranty']],
    [['Performance', [['Power', '2100 W for fast drying'], ['Heat settings', '3 heat and speed combinations'],
      ['Protection', 'ThermoProtect temperature setting, less overheating'], ['Cool shot', 'Yes, to set the style'],
      ['Attachment', 'Slim concentrator nozzle for precise styling']]],
     ['Design & Warranty', [['Handle', 'Foldable handle for easy storage'], ['Cord', 'Long power cord, hanging loop'],
      ['Warranty', '2 year Philips warranty']]]]),
  17: S(
    'Boldfit 6mm anti-skid yoga mat with extra cushioning for joints, a sweat-resistant surface and a carry strap, for yoga, stretching and home workouts.',
    [['ruler', 'Thickness', '6 mm extra thick'], ['checkCircle', 'Surface', 'Anti-skid both sides'],
     ['droplet', 'Finish', 'Sweat resistant'], ['layers', 'Size', '183 x 61 cm'],
     ['box', 'In the pack', 'Mat + carry strap'], ['activity', 'Use', 'Yoga, gym, stretching']],
    [['Product Details', [['Thickness', '6 mm cushioning for knees, elbows and spine'],
      ['Dimensions', 'Approx. 183 x 61 cm, full body length'], ['Material', 'High-density anti-skid foam'],
      ['In the pack', 'Yoga mat with carry strap']]],
     ['Care & Returns', [['Care', 'Wipe with a damp cloth, air dry before rolling'],
      ['Returns', '7-day easy returns on ShopKart']]]]),
  18: S(
    'Kore adjustable dumbbell set up to 20 kg with cast-iron plates and chrome handles, so one set covers light toning to heavy strength training at home.',
    [['layers', 'Total weight', '20 kg adjustable'], ['sparkles', 'Plates', 'Cast-iron plates'],
     ['checkCircle', 'Handles', 'Chrome handles with locks'], ['home', 'Use', 'Home gym workouts'],
     ['activity', 'Training', 'Strength and toning'], ['shield', 'Build', 'Rust-resistant finish']],
    [['Product Details', [['Total weight', '20 kg adjustable set (pair of dumbbells)'],
      ['Plates', 'Cast-iron weight plates, easy to add/remove'], ['Handles', 'Chrome-plated handles with spin-lock collars'],
      ['Use', 'Biceps, chest, shoulders, legs and full-body training']]],
     ['Care & Returns', [['Care', 'Wipe plates dry after use, store indoors'],
      ['Returns', '7-day easy returns on ShopKart']]]]),
  19: S(
    'SG English willow cricket bat with a power-hitting profile and premium cane handle, knocked-in and ready to play for leather-ball matches.',
    [['sparkles', 'Willow', 'English willow'], ['activity', 'Profile', 'Power-hitting profile'],
     ['checkCircle', 'Ready', 'Knocked-in, ready to play'], ['layers', 'Handle', 'Premium cane handle'],
     ['ruler', 'Size', 'Full size, short handle'], ['shield', 'Grip', 'Quality rubber grip']],
    [['Product Details', [['Willow', 'English willow blade'], ['Size', 'Full size (SH), short handle'],
      ['Weight', 'Approx. 1150-1200 g, balanced pick-up'], ['Handle', 'Premium Singapore cane handle'],
      ['Preparation', 'Knocked-in and ready to play, toe guard fitted']]],
     ['Care & Returns', [['Care', 'Oil lightly, keep in a bat cover, avoid damp storage'],
      ['Returns', '7-day easy returns on ShopKart']]]]),
  20: S(
    'Atomic Habits by James Clear: tiny changes, remarkable results. The international bestseller on building good habits and breaking bad ones with small, proven steps.',
    [['book', 'Author', 'James Clear'], ['layers', 'Pages', '320 pages'],
     ['sparkles', 'Genre', 'Self-help, productivity'], ['checkCircle', 'Language', 'English'],
     ['box', 'Format', 'Paperback'], ['star', 'Bestseller', 'International bestseller']],
    [['Book Details', [['Title', 'Atomic Habits'], ['Author', 'James Clear'], ['Publisher', 'Penguin (Random House)'],
      ['Language', 'English'], ['Pages', '320 pages'], ['Format', 'Paperback'], ['Genre', 'Self-help, habits, productivity']]],
     ['About the Book', [['Summary', 'A proven framework for improving every day: make it obvious, attractive, easy and satisfying.'],
      ['Returns', '7-day easy returns on ShopKart']]]]),
  21: S(
    'The Psychology of Money by Morgan Housel: 19 short stories exploring the strange ways people think about wealth, greed and happiness.',
    [['book', 'Author', 'Morgan Housel'], ['layers', 'Pages', '256 pages'],
     ['sparkles', 'Genre', 'Finance, investing'], ['checkCircle', 'Language', 'English'],
     ['box', 'Format', 'Paperback'], ['star', 'Bestseller', 'Global bestseller']],
    [['Book Details', [['Title', 'The Psychology of Money'], ['Author', 'Morgan Housel'], ['Publisher', 'Jaico Publishing House'],
      ['Language', 'English'], ['Pages', '256 pages'], ['Format', 'Paperback'], ['Genre', 'Personal finance, investing, behaviour']]],
     ['About the Book', [['Summary', 'Doing well with money has surprisingly little to do with how smart you are and a lot to do with how you behave.'],
      ['Returns', '7-day easy returns on ShopKart']]]]),
  22: S(
    'JBL Flip 6 portable Bluetooth speaker with JBL Original Pro Sound, IP67 waterproof and dustproof build, and up to 12 hours of playtime for home and outdoors.',
    [['mic', 'Sound', 'JBL Original Pro Sound, 30W'], ['battery', 'Playtime', 'Up to 12 hours'],
     ['droplet', 'Waterproof', 'IP67 waterproof, dustproof'], ['wifi', 'Bluetooth', 'Bluetooth 5.1'],
     ['bolt', 'Charging', 'USB-C, approx. 2.5 hrs'], ['layers', 'Weight', '550 g portable']],
    [['Audio', [['Output', '30W RMS (20W woofer + 10W tweeter)'], ['Drivers', '45 x 80 mm racetrack woofer, 16 mm tweeter'],
      ['Frequency response', '63 Hz - 20 kHz'], ['Features', 'PartyBoost to pair two JBL speakers']]],
     ['Battery & Build', [['Playtime', 'Up to 12 hours'], ['Battery', '4800 mAh Li-ion polymer'],
      ['Charging', 'USB-C, approx. 2.5 hours'], ['Water resistance', 'IP67, waterproof and dustproof'],
      ['Dimensions', '178 x 68 x 72 mm'], ['Weight', '550 g']]],
     ['Connectivity & Warranty', [['Bluetooth', '5.1, connects up to 2 devices'], ['In the box', 'Flip 6, USB-C cable, quick start guide'],
      ['Warranty', '1 year JBL warranty']]]]),
  23: S(
    'Philips HL7756 mixer grinder with a powerful 750W motor, three stainless-steel jars and turbo mode for chutneys, masalas, smoothies and batters.',
    [['bolt', 'Motor', '750 W powerful motor'], ['layers', 'Jars', '3 stainless-steel jars'],
     ['sparkles', 'Mode', 'Turbo mode'], ['checkCircle', 'Speed', '3 speed + pulse'],
     ['shield', 'Warranty', '2 year warranty'], ['home', 'Use', 'Grinding, blending, chutney']],
    [['Performance', [['Motor', '750 W, high-torque'], ['Speed', '3 speed settings with pulse and turbo mode'],
      ['Jars', '3 stainless-steel jars: wet, dry and chutney'], ['Blades', 'Sharp stainless-steel blades']]],
     ['Design & Warranty', [['Body', 'Sturdy ABS body, compact footprint'], ['Safety', 'Overload protection, anti-slip feet'],
      ['Warranty', '2 year Philips warranty']]]]),
  24: S(
    "Levi's classic-fit denim jacket in premium stretch denim with button closure. The timeless trucker silhouette layers over everything, season after season.",
    [['shirt', 'Fabric', 'Premium stretch denim'], ['checkCircle', 'Fit', 'Classic trucker fit'],
     ['layers', 'Closure', 'Button closure'], ['ruler', 'Sizes', 'S to XXL'],
     ['sparkles', 'Pockets', 'Chest flap pockets'], ['refresh', 'Care', 'Wash inside out']],
    [['Product Details', [['Fabric', 'Cotton-rich stretch denim'], ['Fit', 'Classic fit, trucker style'],
      ['Closure', 'Metal button closure'], ['Pockets', '2 chest flap pockets + side pockets'],
      ['Sizes', 'S, M, L, XL, XXL'], ['Occasion', 'Casual, layering, all seasons']]],
     ['Care & Returns', [['Wash care', 'Machine wash cold inside out with similar colours'],
      ['Returns', '7-day easy returns on ShopKart']]]]),
};

// Category fallback for admin-added products without stored specifications,
// built from the product's own highlights so the spec slide is never empty.
export function genericSpecs(p) {
  const highlights = (p.highlights || []).filter(Boolean);
  return {
    about: p.description || `${p.name} by ${p.brand}. Shop genuine ${p.brand} products on ShopKart with quality checks, easy returns and fast doorstep delivery across India.`,
    keyFeatures: highlights.slice(0, 6).map((h) => ({ icon: 'checkCircle', label: 'Feature', value: h })),
    groups: [
      { title: 'Product Details', rows: [
        ['Brand', p.brand || 'ShopKart'], ['Category', p.category || 'General'],
        ...highlights.map((h, i) => [`Feature ${i + 1}`, h]),
      ] },
      { title: 'Delivery & Returns', rows: [
        ['Delivery', 'Fast doorstep delivery across India'], ['Returns', '7-day easy returns'],
        ['Warranty', 'Brand warranty as applicable'], ['Seller', p.seller || 'ShopKart Retail'],
      ] },
    ],
  };
}

// Accept specifications as an object (bundled catalog) or a JSON string
// (backend product_products.specifications column / admin form).
export function parseSpecifications(value) {
  if (!value) return null;
  let obj = value;
  if (typeof value === 'string') {
    if (!value.trim()) return null;
    try { obj = JSON.parse(value); } catch { return null; }
  }
  if (!obj || !Array.isArray(obj.groups) || !obj.groups.length) return null;
  return {
    about: obj.about || '',
    keyFeatures: Array.isArray(obj.keyFeatures) ? obj.keyFeatures : [],
    groups: obj.groups.filter((g) => g && Array.isArray(g.rows) && g.rows.length),
  };
}

// Resolution order: stored specifications -> bundled specs for the seeded
// product (matched by id 1-24 when the brand still matches, so an admin
// product reusing an id never inherits wrong specs) -> category fallback.
export function specsForProduct(p, bundledBrand) {
  const stored = parseSpecifications(p.specifications);
  if (stored && stored.groups.length) return stored;
  const bundled = productSpecs[p.id];
  const brandOk = !bundledBrand
    || String(p.brand || '').trim().toLowerCase() === String(bundledBrand).trim().toLowerCase();
  if (bundled && brandOk) return bundled;
  return genericSpecs(p);
}
