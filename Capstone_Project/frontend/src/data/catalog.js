// Bundled catalog of real-brand products (ids 1-24) — used when the backend
// API is unreachable (Offline demo mode) and to de-stale old seeded rows.
// When GET /api/products succeeds, API products replace this list.
// Real product photographs (Pexels CDN; credits in documentation/image-credits.md).
// Local /products/p<id>.svg files remain only as an <img> onError fallback.
export const productImages = {
  1: 'https://images.pexels.com/photos/6753219/pexels-photo-6753219.jpeg?auto=compress&cs=tinysrgb&w=800',
  2: 'https://images.pexels.com/photos/6372819/pexels-photo-6372819.jpeg?auto=compress&cs=tinysrgb&w=800',
  3: 'https://images.pexels.com/photos/3585795/pexels-photo-3585795.jpeg?auto=compress&cs=tinysrgb&w=800',
  4: 'https://images.pexels.com/photos/7031884/pexels-photo-7031884.jpeg?auto=compress&cs=tinysrgb&w=800',
  5: 'https://images.pexels.com/photos/11700618/pexels-photo-11700618.jpeg?auto=compress&cs=tinysrgb&w=800',
  6: 'https://images.pexels.com/photos/8015312/pexels-photo-8015312.jpeg?auto=compress&cs=tinysrgb&w=800',
  7: 'https://images.pexels.com/photos/1456737/pexels-photo-1456737.jpeg?auto=compress&cs=tinysrgb&w=800',
  8: 'https://images.pexels.com/photos/7588851/pexels-photo-7588851.jpeg?auto=compress&cs=tinysrgb&w=800',
  9: 'https://images.pexels.com/photos/915917/pexels-photo-915917.jpeg?auto=compress&cs=tinysrgb&w=800',
  10: 'https://images.pexels.com/photos/4509047/pexels-photo-4509047.jpeg?auto=compress&cs=tinysrgb&w=800',
  11: 'https://bydash.com/cdn/shop/products/DMAF360RD_Hero_2.jpg?v=1673370296&width=1946',
  12: 'https://images.pexels.com/photos/8251914/pexels-photo-8251914.jpeg?auto=compress&cs=tinysrgb&w=800',
  13: 'https://images.pexels.com/photos/5824550/pexels-photo-5824550.jpeg?auto=compress&cs=tinysrgb&w=800',
  14: 'https://images.pexels.com/photos/7321710/pexels-photo-7321710.jpeg?auto=compress&cs=tinysrgb&w=800',
  15: 'https://images.pexels.com/photos/7810564/pexels-photo-7810564.jpeg?auto=compress&cs=tinysrgb&w=800',
  16: 'https://images.pexels.com/photos/7755521/pexels-photo-7755521.jpeg?auto=compress&cs=tinysrgb&w=800',
  17: 'https://images.pexels.com/photos/8437015/pexels-photo-8437015.jpeg?auto=compress&cs=tinysrgb&w=800',
  18: 'https://images.pexels.com/photos/1587202/pexels-photo-1587202.jpeg?auto=compress&cs=tinysrgb&w=800',
  19: 'https://images.pexels.com/photos/4747326/pexels-photo-4747326.jpeg?auto=compress&cs=tinysrgb&w=800',
  20: 'https://images.pexels.com/photos/23833967/pexels-photo-23833967.jpeg?auto=compress&cs=tinysrgb&w=800',
  21: 'https://images.pexels.com/photos/5632401/pexels-photo-5632401.jpeg?auto=compress&cs=tinysrgb&w=800',
  22: 'https://images.pexels.com/photos/34241799/pexels-photo-34241799/free-photo-of-portable-bluetooth-speaker-against-yellow-background.jpeg?auto=compress&cs=tinysrgb&w=800',
  23: 'https://images.pexels.com/photos/6802632/pexels-photo-6802632.jpeg?auto=compress&cs=tinysrgb&w=800',
  24: 'https://images.pexels.com/photos/6770027/pexels-photo-6770027.jpeg?auto=compress&cs=tinysrgb&w=800',
};
export const categoryImages = {
  'Electronics': 'https://images.pexels.com/photos/16387546/pexels-photo-16387546/free-photo-of-camera-iphone-rellotge-de-polsera-auriculars.jpeg?auto=compress&cs=tinysrgb&w=800',
  'Fashion': 'https://images.pexels.com/photos/11435536/pexels-photo-11435536.jpeg?auto=compress&cs=tinysrgb&w=800',
  'Home & Kitchen': 'https://images.pexels.com/photos/6933769/pexels-photo-6933769.jpeg?auto=compress&cs=tinysrgb&w=800',
  'Beauty': 'https://images.pexels.com/photos/4620873/pexels-photo-4620873.jpeg?auto=compress&cs=tinysrgb&w=800',
  'Sports': 'https://images.pexels.com/photos/6739958/pexels-photo-6739958.jpeg?auto=compress&cs=tinysrgb&w=800',
  'Books': 'https://images.pexels.com/photos/9325321/pexels-photo-9325321.jpeg?auto=compress&cs=tinysrgb&w=800',
};
export const heroImages = [
  'https://images.pexels.com/photos/8638308/pexels-photo-8638308.jpeg?auto=compress&cs=tinysrgb&w=1600',
  'https://images.pexels.com/photos/6214387/pexels-photo-6214387.jpeg?auto=compress&cs=tinysrgb&w=1600',
];

// Extra real angle/detail photographs for the 360° viewer (verified
// 2026-12-28: curl -fsSLI with browser UA + cross-origin Referer returned
// HTTP 200 image/* for every URL below). Products without an entry reuse
// their category photo as the detail view and CSS transforms of the main
// photo for side/back, so every product (incl. admin-added) rotates.
export const extraViews = {
  1: { side: 'https://cdn.multitronic.fi/images/prod/7/4/A10400006-4.webp' },
  5: { side: 'https://zerolifestyle.co/cdn/shop/files/black_3.webp?v=1737962299&width=800',
       detail: 'https://shop.softbankselection.jp/client_info/SBCS/itemimage/4580731170839_c3.jpg' },
  7: { side: 'https://cdn11.bigcommerce.com/s-8lwkyk05bo/images/stencil/2560w/products/45283/905969/media__95727.1767013825.jpg?c=2',
       detail: 'https://www.steed-sports.com/products/915510671/assets/gallery_nologo/0601/plain/0601_plain_001.webp' },
  9: { side: 'https://stitchpromotions.com/assets/images/gallery/leatherwallet/leatherwalletgallery7.webp' },
  11: { side: 'https://nutricookworld.com/cdn/shop/files/1copy.jpg?v=1733495095&width=1680' },
  13: { side: 'https://madisonliquidators.com/images/items/80/1150/26227-mid-back-task-chair-2.webp' },
  14: { side: 'https://www.laurenbrookecosmetiques.com/cdn/shop/files/lauren-brooke-organic-facial-serum-samples-primary-v1.webp?v=1792122724&width=1024',
        detail: 'https://www.perfumeandcare.com/assets/face-care-product-face-serum.webp' },
  17: { detail: 'https://merchery.co/cdn-cgi/image/width=1200,quality=90,format=auto/cms/uploads/MERCHERY_Manduka_yoga_mat_black_details_1_6d98810eb8.jpg' },
  22: { side: 'https://assets.dc-onesource.com/5/5/552d2c315963f24bd3cc785c07360d6b.jpg' },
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
  [11,'Pigeon Air Fryer 5.5L Digital','Home & Kitchen','Pigeon',5999,11999,4.6,15420,60,'5.5L family-size basket, Digital touch panel, 8 preset menus, Up to 85% less oil'],
  [12,'Bombay Dyeing Cotton Bedsheet King Size','Home & Kitchen','Bombay Dyeing',999,2499,4.2,13450,260,'King size, 100% cotton, 144 TC, 2 pillow covers included'],
  [13,'Green Soul Ergonomic Office Chair','Home & Kitchen','Green Soul',8999,18999,4.5,4320,35,'Ergonomic lumbar support, Adjustable armrests, Breathable mesh back, Height adjustable'],
  [14,'Minimalist Vitamin C Face Serum 30ml','Beauty','Minimalist',499,999,4.3,31200,600,'10% Vitamin C, Brightening face serum, 30ml, Dermatologist tested'],
  [15,'Lakmé Matte Lipstick Set of 6','Beauty','Lakmé',699,1499,4.1,8760,350,'Set of 6 shades, Matte finish, Long-lasting colour, Smudge resistant'],
  [16,'Philips ThermoProtect Hair Dryer 1800W','Beauty','Philips',1499,3499,4.4,6540,120,'1800W drying power, ThermoProtect temperature setting, Cool shot button, 3 heat and speed settings'],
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
  fallbackImage: `/products/p${id}.svg`,
  badge: ratingCount > 20000 ? 'Bestseller' : null,
  description: `${name} by ${brand}. ${highlights}. Shop genuine ${brand} ${category.toLowerCase()} on ShopKart with easy returns, secure payments and doorstep delivery across India.`,
  reviews: reviewers.map(([author, text], i) => ({
    author, text, rating: Math.min(5, Math.round(rating) - (i === 2 ? 1 : 0)),
    date: `2026-1${i}-1${i + 2}`,
  })),
}));

export const categories = ['Electronics', 'Fashion', 'Home & Kitchen', 'Beauty', 'Sports', 'Books'];
export const categoryEmoji = { Electronics: '📱', Fashion: '👕', 'Home & Kitchen': '🍳', Beauty: '🧴', Sports: '🏏', Books: '📚' };

export const formatINR = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });
export const discountPct = (p) => (p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0);

// Affordable trio used by the "Demo: Buy 3 products" case-study helper.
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
