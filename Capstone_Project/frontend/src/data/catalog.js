// Bundled catalog — used when the backend API is unreachable (Offline demo mode).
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

const raw = [
  [1,'Nova X5 Pro Smartphone 5G','Electronics','Nova',24999,32999,4.5,12480,45,'8GB RAM, 256GB storage, 108MP camera'],
  [2,'AeroBook 14 Laptop Intel i5','Electronics','AeroBook',54990,72990,4.6,5320,22,'16GB RAM, 512GB SSD, backlit keyboard'],
  [3,'SoundWave Wireless Earbuds','Electronics','SoundWave',1999,4999,4.3,45210,320,'36h playtime, ENC calls, fast charge'],
  [4,'VisionMax 55 inch 4K Smart TV','Electronics','VisionMax',38999,64999,4.7,8910,18,'Dolby Vision, hands-free voice'],
  [5,'PulseFit Smartwatch Series 8','Electronics','PulseFit',3499,8999,4.2,28750,210,'AMOLED, SpO2, Bluetooth calling'],
  [6,'Cotton Regular Fit T-Shirt Pack of 3','Fashion','UrbanThread',899,1999,4.1,19340,500,'100% cotton, pre-shrunk'],
  [7,'Running Shoes FlexRun','Fashion','StrideX',1799,3999,4.4,11230,180,'Lightweight mesh, cushioned sole'],
  [8,'Women Floral Summer Dress','Fashion','UrbanThread',1299,2999,4.3,7640,140,'Breathable rayon, knee length'],
  [9,'Leather Wallet RFID Protected','Fashion','CraftLine',599,1499,4.5,22100,400,'Genuine leather, 8 card slots'],
  [10,'Non-Stick Cookware Set 5 Piece','Home & Kitchen','KitchenPro',2499,5999,4.4,9870,95,'Induction base, PFOA free'],
  [11,'Air Fryer 5.5L Digital','Home & Kitchen','KitchenPro',5999,11999,4.6,15420,60,'85% less oil, 8 presets'],
  [12,'Cotton Bedsheet King Size','Home & Kitchen','HomeNest',999,2499,4.2,13450,260,'144 TC, 2 pillow covers'],
  [13,'Ergonomic Office Chair','Home & Kitchen','HomeNest',8999,18999,4.5,4320,35,'Lumbar support, adjustable arms'],
  [14,'Vitamin C Face Serum 30ml','Beauty','GlowSkin',499,999,4.3,31200,600,'15% vitamin C, dermat tested'],
  [15,'Matte Lipstick Set of 6','Beauty','GlowSkin',699,1499,4.1,8760,350,'Long lasting, smudge proof'],
  [16,'Hair Dryer 1800W Ionic','Beauty','StylePro',1499,3499,4.4,6540,120,'Cool shot, foldable handle'],
  [17,'Yoga Mat 6mm Anti-Skid','Sports','FlexFit',699,1799,4.3,17890,300,'Extra thick, carry strap'],
  [18,'Adjustable Dumbbell Set 20kg','Sports','FlexFit',2999,5999,4.6,5430,70,'Cast iron plates, chrome handles'],
  [19,'Cricket Bat English Willow','Sports','StrideX',4499,8999,4.7,3210,40,'Grade 1 willow, knocked-in'],
  [20,'Atomic Habits Paperback','Books','Penguin',499,799,4.8,45670,800,'Bestseller, tiny changes remarkable results'],
  [21,'The Psychology of Money','Books','Jaico',399,599,4.7,28900,650,'Timeless lessons on wealth'],
  [22,'Bluetooth Speaker BoomBox','Electronics','SoundWave',2799,6999,4.4,14230,160,'24W, IPX7, 18h battery'],
  [23,'Mixer Grinder 750W 3 Jars','Home & Kitchen','KitchenPro',3299,7499,4.5,7650,85,'Stainless jars, 2yr warranty'],
  [24,'Denim Jacket Classic Fit','Fashion','UrbanThread',1599,3499,4.2,4980,110,'Stretch denim, button closure'],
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
  fallbackImage: `/products/p${id}.svg`,
  badge: ratingCount > 20000 ? 'Bestseller' : null,
  description: `${name} by ${brand}. ${highlights}. A quality ${category.toLowerCase()} pick from ShopKart with easy returns, secure payments and doorstep delivery across India.`,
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
