import { productSpecs } from './specs.js';

// Bundled catalog of real-brand products (ids 1-24) — used when the backend
// API is unreachable and to de-stale old seeded rows.
// When GET /api/products succeeds, API products replace this list.
// Real matching brand product photographs on bright white/light backgrounds
// (manufacturer/retailer CDNs; credits in documentation/image-credits.md).
// Every URL verified 2026-12-29 (re-audited same day: 34 catalog/category/hero URLs downloaded with cross-origin Referer, visually matched; smartwatch, air-fryer and hero-headphone photos replaced for dark/mismatched backgrounds): curl -fsSLI with browser UA + cross-origin
// Referer returned HTTP 200 image/*, and key photos were visually checked.
// If a photo fails to load, the UI shows a clean neutral ShopKart
// placeholder (see PLACEHOLDER_IMG in components/ui.jsx) — never a cartoon.
export const productImages = {
  1: 'https://online.citizencard.com/discount-images/offer/get-the-apple-iphone-15-for-gbp29-99-month-with-10gb-of-data.jpg',
  2: 'https://www.red-dot.org/fileadmin/_processed_/1/a/csm_50-03611-2021-3_1eb91f6703.jpg',
  3: 'https://images-na.ssl-images-amazon.com/images/I/71q7Fb5YPJL.jpg',
  4: 'https://images.lifestyleasia.com/wp-content/uploads/sites/7/2023/07/12175603/1-14.jpg',
  5: 'https://assets.myntassets.com/h_200,w_200,c_fill,g_auto/h_1440,q_75,w_1080/v1/assets/images/25743604/2023/11/20/e3df4b2c-d3d7-493c-bc05-c585b7df90961700473168920-Noise-ColorFit-Pro-5-44mm-Smartwatch---Midnight-Black-504170-1.jpg',
  6: 'https://images.bewakoof.com/original/men-s-half-sleeve-t-shirt-pack-of-3-black-blue-white-325725-1655930056-1.jpg',
  7: 'https://static.nike.com/a/images/t_web_pdp_936_v2/f_auto,u_9ddf04c7-2a9a-4d76-add1-d15af8f0263d,c_scale,fl_relative,w_1.0,h_1.0,fl_layer_apply/cd6dd402-923f-4db1-8b88-54ca099531b1/NIKE+REVOLUTION+7.png',
  8: 'https://assets.myntassets.com/h_200,w_200,c_fill,g_auto/h_1440,q_75,w_1080/v1/assets/images/2024/OCTOBER/14/z0H3F8Ak_b687d56eadc2478d867e0c8fd907d4f2.jpg',
  9: 'https://m.media-amazon.com/images/I/912ZGIQ-36L.jpg',
  10: 'https://www.homestoreandmore.ie/dw/image/v2/BCBN_PRD/on/demandware.static/-/Sites-master/default/images/Prestige-9x-Stronger-5-Piece-Cookware-Set-saucepan-sets-132218-hi-res-0.jpg',
  11: 'https://media.tatacroma.com/Croma%20Assets/Small%20Appliances/Fryers%20and%20Grills/Images/274978_0_tbabfo.png',
  12: 'https://assets.myntassets.com/assets/images/20395002/2022/10/14/e781a76c-bae7-460a-8716-12eaba2ca1111665733458299BOMBAYDYEINGBlueWhiteGeometric180TCKingBedsheetwith2PillowCo1.jpg',
  13: 'https://m.media-amazon.com/images/I/81Jzxw-CVhL.jpg',
  14: 'https://assets.myntassets.com/h_720,q_90,w_540/v1/assets/images/27955566/2024/3/1/529bd56b-76cd-41c6-b4ac-bcfafe85be5d1709272145042MinimalistVitaminC10FaceSerumforForBrighterGlowingHealthyLoo1.jpg',
  15: 'https://www.dealhub.pk/storage/product-image/638_dealhub.pk_413768_id_192.jpg',
  16: 'https://m.media-amazon.com/images/I/61PiNyzXQfL._AC_SL3840_.jpg',
  17: 'https://m.media-amazon.com/images/I/617ETkZVl2L._SL1500_.jpg',
  18: 'https://m.media-amazon.com/images/I/811ZHNca4EL._AC_SL3840_.jpg',
  19: 'https://shop.teamsg.in/cdn/shop/files/01_fc48ba8d-09a8-404d-8327-004a9f275173.jpg?v=1786957453&width=1680',
  20: 'https://m.media-amazon.com/images/I/61M6KzUbf7L._AC_UF1000,1000_QL80_.jpg',
  21: 'https://www.midlandbookshop.com/s/607fe93d7eafcac1f2c73ea4/60b649f9c105016f922d4b08/81cpdacjjcl-640x640.jpg',
  22: 'https://content.abt.com/image.php/c219db7905fb95f1bf5d2dfc4eb73588?image=/images/products/BDP_Images/JBL-Flip-6-Black-Portable-Waterproof-Speaker-JBLFLIP6BLKAM-Front-View.jpg&ck=2',
  23: 'https://rukminim2.flixcart.com/image/1600/2130/xif0q/mixer-grinder-juicer/r/7/i/hl7756-03-philips-original-imaheqngksjezgyw.jpeg?q=80',
  24: 'https://merci-merci.com/cdn/shop/files/Levis_A17430176_Veste_Seule_e687ae6b-eb80-474b-9090-f27ba1217984.jpg?v=1792414664&width=1080',
};
export const categoryImages = {
  'Electronics': 'https://images.pexels.com/photos/30909359/pexels-photo-30909359/free-photo-of-maqueta-de-pantalla-buida-del-telefon-intel-ligent-rellotge-d-auriculars-per-portar-cada-dia.jpeg?auto=compress&cs=tinysrgb&w=800',
  'Fashion': 'https://cdn.shopify.com/s/files/1/0458/6117/5446/files/fashion-sneakers-on-yellow-turquoise-background-c-2023-11-27-05-34-18-utc.jpg?v=1729510486',
  'Home & Kitchen': 'https://images.quince.com/2KCsCegjohDfaxgp9Go2DW/2a4fcfa8855e243c741a95b53f51d76d/Pan_Set_190682__2_.jpg?w=1600&q=90&h=2000&reqOrigin=website-ssr',
  'Beauty': 'https://images.squarespace-cdn.com/content/v1/54379dc9e4b02667fff75285/1463451121420-64SYIO8E6NN9CDGO7VBF/lipstick-still-life-photography-big-close-up-cosmetics-make-up-photographer-london-3-pink.jpg?format=1500w',
  'Sports': 'https://d3shuj1m0xtav1.cloudfront.net/blog/covers/ai/what-sports-goods-shops-should-list-first-in-an-online-store-9b59db25f6.jpg',
  'Books': 'https://images.squarespace-cdn.com/content/v1/676dadaad6f4690c3dd96007/44d6b7f3-658f-4384-b3c2-80f8d8523f94/stacked-books-on-wooden-desk-front-view-2023-11-27-05-03-48-utc.jpg?format=1000w',
};
export const heroImages = [
  'https://static.vecteezy.com/system/resources/previews/048/634/529/non_2x/mobile-device-mockup-with-screen-and-headphones-on-lemon-background-free-photo.jpg',
  'https://img.myloview.se/affischer/ung-beautfiul-rodharig-tjej-med-pasar-700-114043124.jpg',
  'https://m.media-amazon.com/images/I/81nCU08J28L._AC_UF1000,1000_QL80_.jpg',
  'https://www.boundlessnetwork.com/hs-fs/hubfs/headphones%20BL%20moment.jpg?width=1920&name=headphones%20BL%20moment.jpg',
];

// Extra verified same-product angle photograph for the 360 viewer (JBL Flip 6,
// second angle of the same black unit). All previous mismatched extra views
// were removed: products without an entry use CSS transforms of the main
// photo for side/back and their category photo for detail, so nothing fake
// rotates into view.
export const extraViews = {
  22: { side: 'https://ar.huemenar.com/media/assets/jbl/flip-6/black/poster.png' },
};

// Build the 4-view gallery the 360° viewer rotates through. `flip` mirrors
// the photo for the back/left side; `crop` zooms a region for detail.
export function buildViews({ id, image, category }) {
  const extra = extraViews[id] || {};
  const catImg = categoryImages[category] || image;
  return [
    { label: 'Front', angle: 0, src: image },
    { label: 'Side', angle: 90, src: extra.side || image, crop: extra.side ? null : 'side' },
    { label: 'Back', angle: 180, src: image, flip: true, shade: true },
    { label: 'Detail', angle: null, src: extra.detail || catImg, crop: extra.detail ? null : 'detail' },
  ];
}

const raw = [
  [1,'Apple iPhone 15 (128 GB)','Electronics','Apple',65999,69900,4.5,12480,45,'A16 Bionic chip, 6.1-inch Super Retina XDR display, 48MP main camera, 128GB storage, Dynamic Island, USB-C'],
  [2,'HP Pavilion 14 Laptop Intel Core i5','Electronics','HP',54990,72990,4.6,5320,22,'Intel Core i5 processor, 16GB RAM, 512GB SSD, 14-inch Full HD display, Backlit keyboard, Windows 11'],
  [3,'boAt Airdopes 141 True Wireless Earbuds','Electronics','boAt',1299,4490,4.3,45210,320,'42 hours total playtime, ENx clear calls, Low-latency Beast Mode, IPX4 sweat resistance, Fast charge'],
  [4,'Sony BRAVIA 55 inch 4K Ultra HD Smart TV','Electronics','Sony',54990,89990,4.7,8910,18,'55-inch 4K Ultra HD display, Dolby Vision and Atmos, Google TV, Hands-free voice control, 4K HDR processor'],
  [5,'Noise ColorFit Pro 5 Smartwatch','Electronics','Noise',3499,8999,4.2,28750,210,'1.85-inch AMOLED display, Bluetooth calling, SpO2 and heart-rate tracking, Up to 7-day battery'],
  [6,'Bewakoof Cotton Regular Fit T-Shirt (Pack of 3)','Fashion','Bewakoof',899,1999,4.1,19340,500,'Pack of 3, 100% cotton, Regular fit, Breathable everyday fabric, Pre-shrunk'],
  [7,'Nike Revolution 7 Running Shoes','Fashion','Nike',3595,4995,4.4,11230,180,'Lightweight breathable mesh, Soft foam cushioning, Flexible traction outsole, Everyday running comfort'],
  [8,'AND Women Floral Summer Dress','Fashion','AND',1299,2999,4.3,7640,140,'Floral print, Breathable summer fabric, Knee length, Regular fit'],
  [9,'WildHorn Leather Wallet RFID Protected','Fashion','WildHorn',599,1499,4.5,22100,400,'Genuine leather, RFID protection, 8 card slots, Slim bifold design'],
  [10,'Prestige Non-Stick Cookware Set (5 Piece)','Home & Kitchen','Prestige',2499,5999,4.4,9870,95,'5-piece set, Non-stick coating, Induction-friendly base, Easy to clean'],
  [11,'Pigeon Healthifry 4.2L Digital Air Fryer','Home & Kitchen','Pigeon',5999,11999,4.6,15420,60,'4.2L basket, Digital touch panel, 360 degree air circulation, Up to 85% less oil'],
  [12,'Bombay Dyeing Cotton Bedsheet King Size','Home & Kitchen','Bombay Dyeing',999,2499,4.2,13450,260,'King size, 100% cotton, 180 TC, 2 pillow covers included'],
  [13,'Green Soul Ergonomic Office Chair','Home & Kitchen','Green Soul',8999,18999,4.5,4320,35,'Ergonomic lumbar support, Adjustable armrests, Breathable mesh back, Height adjustable'],
  [14,'Minimalist Vitamin C Face Serum 30ml','Beauty','Minimalist',499,999,4.3,31200,600,'10% Vitamin C, Brightening face serum, 30ml, Dermatologist tested'],
  [15,'Lakmé Matte Lipstick Set of 6','Beauty','Lakmé',699,1499,4.1,8760,350,'Set of 6 shades, Matte finish, Long-lasting colour, Smudge resistant'],
  [16,'Philips ThermoProtect Hair Dryer 2100W','Beauty','Philips',1499,3499,4.4,6540,120,'2100W drying power, ThermoProtect temperature setting, Cool shot button, 3 heat and speed settings'],
  [17,'Boldfit Yoga Mat 6mm Anti-Skid','Sports','Boldfit',699,1799,4.3,17890,300,'6mm extra thickness, Anti-skid surface, Carry strap included, Sweat resistant'],
  [18,'Kore Adjustable Dumbbell Set 20kg','Sports','Kore',2999,5999,4.6,5430,70,'20kg adjustable set, Cast iron plates, Chrome handles, Home workout ready'],
  [19,'SG English Willow Cricket Bat','Sports','SG',4499,8999,4.7,3210,40,'English willow, Power-hitting profile, Knocked-in and ready to play, Premium cane handle'],
  [20,'Atomic Habits by James Clear (Paperback)','Books','Penguin',499,799,4.8,45670,800,'By James Clear, Paperback edition, Tiny changes remarkable results, International bestseller'],
  [21,'The Psychology of Money by Morgan Housel','Books','Jaico',399,599,4.7,28900,650,'By Morgan Housel, Paperback edition, Timeless lessons on wealth and greed'],
  [22,'JBL Flip 6 Bluetooth Speaker','Electronics','JBL',8999,11999,4.4,14230,160,'JBL Original Pro Sound, IP67 waterproof and dustproof, 12 hours playtime, Portable design'],
  [23,'Philips HL7756 Mixer Grinder 750W (3 Jars)','Home & Kitchen','Philips',3299,7499,4.5,7650,85,'750W motor, 3 stainless steel jars, Turbo mode, 2-year warranty'],
  [24,"Levi's Denim Jacket Classic Fit",'Fashion',"Levi's",2799,4999,4.2,4980,110,'Classic fit, Premium stretch denim, Button closure, Timeless trucker style'],
];

const reviewers = [
  ['Aarav S.', 'Value for money. Delivery was quick and packaging was neat.'],
  ['Priya M.', 'Quality is exactly as shown. Very happy with this purchase!'],
  ['Rohan K.', 'Good product for the price. Would recommend to friends.'],
];

export const catalog = raw.map(([id, name, category, brand, price, mrp, rating, ratingCount, stock, highlights]) => ({
  id, name, category, brand, price, mrp, rating, ratingCount, stock,
  highlights: highlights.split(',').map((s) => s.trim()),
  image: productImages[id],
  gallery: buildViews({ id, image: productImages[id], category }),
  views: buildViews({ id, image: productImages[id], category }),
  assured: rating >= 4.3,
  seller: 'ShopKart Retail',
  badge: ratingCount > 20000 ? 'Bestseller' : null,
  description: `${name} by ${brand}. ${highlights}. Shop genuine ${brand} ${category.toLowerCase()} on ShopKart with easy returns, secure payments and doorstep delivery across India.`,
  specifications: productSpecs[id] || null,
  about: productSpecs[id]?.about || '',
  reviews: reviewers.map(([author, text], i) => ({
    author, text, rating: Math.min(5, Math.round(rating) - (i === 2 ? 1 : 0)),
    date: `2026-1${i}-1${i + 2}`,
  })),
}));

export const categories = ['Electronics', 'Fashion', 'Home & Kitchen', 'Beauty', 'Sports', 'Books'];

export const formatINR = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });
export const discountPct = (p) => (p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0);

// Affordable trio used by the "buy 3 products" helper.
export const demoTrioIds = [3, 17, 20];

export const coupons = {
  FIRST10: { label: '10% off up to ₹500 (min ₹999)', min: 999, apply: (t) => Math.min(500, Math.round(t * 0.10)) },
  FESTIVE20: { label: '20% off up to ₹2,000 (min ₹2,999)', min: 2999, apply: (t) => Math.min(2000, Math.round(t * 0.20)) },
  FREESHIP: { label: 'Free delivery', min: 0, apply: () => 0, freeShip: true },
};

// Realism helpers shared by cards / product page / cart.
export const emiPerMonth = (price) => Math.max(99, Math.round(Number(price || 0) / 12));
export const deliveryDate = (days = 3) => new Date(Date.now() + days * 864e5)
  .toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
export const deliveryDateShort = (days = 3) => new Date(Date.now() + days * 864e5)
  .toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
// Deterministic "% claimed" for deals (stable per product, no flicker).
export const claimedPct = (p) => 35 + ((Number(p.id) * 37 + Number(p.ratingCount || 0)) % 60);

// Pre-upgrade placeholder brands/names. If the backend still serves a seeded
// product (id 1-24) under one of these, StoreContext overrides the display
// name/brand/price/mrp/highlights from this catalog so real brands show even
// before the backend DB migration/restart. Admin-added products (id > 24)
// and admin edits that use a real brand are never overridden.
export const OLD_FAKE_BRANDS = ['nova', 'aerobook', 'soundwave', 'visionmax', 'pulsefit',
  'urbanthread', 'stridex', 'craftline', 'kitchenpro', 'homenest', 'glowskin', 'stylepro', 'flexfit'];
export const OLD_FAKE_NAMES = [
  'Nova X5 Pro Smartphone 5G', 'AeroBook 14 Laptop Intel i5', 'SoundWave Wireless Earbuds',
  'VisionMax 55 inch 4K Smart TV', 'PulseFit Smartwatch Series 8', 'Running Shoes FlexRun',
  'Bluetooth Speaker BoomBox',
];

// Accent/punctuation-insensitive, all-tokens search so "iphone 15",
// "boat airdopes", "lakme lipstick" and "levis jacket" all match.
export const normalizeSearch = (v) => String(v || '').normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]/g, '')
  .replace(/[^a-z0-9]+/g, ' ').trim();
export function matchesQuery(p, q) {
  const tokens = normalizeSearch(q).split(' ').filter(Boolean);
  if (!tokens.length) return true;
  const hay = normalizeSearch(`${p.name} ${p.brand} ${p.category} ${(p.highlights || []).join(' ')}`);
  return tokens.every((t) => hay.includes(t));
}
export const catalogById = Object.fromEntries(catalog.map((p) => [String(p.id), p]));
