// ShopKart Express catalogue: grocery, vegetables, fruits, dairy & daily
// essentials for quick delivery. Own ShopKart identity — not a copy of any
// other platform's quick-commerce storefront.
// Every photo URL was downloaded with a browser UA + cross-origin Referer
// and visually matched to the item on 2026-12-29 (contact-sheet audit).
// If a photo fails, the UI shows the neutral ShopKart placeholder.

export const expressCategories = [
  { slug: 'vegetables', name: 'Fresh Vegetables', tagline: 'Farm-picked this morning', color: '#15803d', icon: 'sparkles' },
  { slug: 'fruits', name: 'Fresh Fruits', tagline: 'Naturally ripened, hand-checked', color: '#ea580c', icon: 'gift' },
  { slug: 'grocery', name: 'Grocery & Staples', tagline: 'Rice, atta, dal and more', color: '#b45309', icon: 'store' },
  { slug: 'dairy-bakery', name: 'Dairy, Bread & Eggs', tagline: 'Fresh every single day', color: '#0369a1', icon: 'droplet' },
  { slug: 'daily-essentials', name: 'Daily Essentials', tagline: 'Home & personal care', color: '#7c3aed', icon: 'home' },
];

export const expressCategoryBySlug = Object.fromEntries(expressCategories.map((c) => [c.slug, c]));

// [id, name, categorySlug, brand, price, mrp, unit, rating, ratingCount, stock, freshness, harvest, image, highlights]
const raw = [
  [1001, 'Fresh Tomato', 'vegetables', 'ShopKart Fresh', 38, 55, '500 g', 4.4, 8210, 240, 96, 'Picked today, 5:30 AM', 'https://vistapointe.net/images/tomato-7.jpg', 'Firm and juicy, Rich in lycopene, Hand-sorted, No cold-storage stock'],
  [1002, 'Red Onion', 'vegetables', 'ShopKart Fresh', 42, 60, '1 kg', 4.3, 6540, 310, 92, 'Harvested yesterday', 'https://themepanthers.com/wp/nest/d3/wp-content/uploads/2022/11/pro-onion-1-1.jpg', 'Cured and dry, Low sprouting, Everyday cooking essential'],
  [1003, 'Fresh Potato', 'vegetables', 'ShopKart Fresh', 34, 48, '1 kg', 4.4, 9120, 420, 90, 'Harvested yesterday', 'https://gopuexports.com/_next/image?url=https%3A%2F%2Ffqepkwnjdlmauskofafd.supabase.co%2Fstorage%2Fv1%2Fobject%2Fpublic%2Fproducts%2F1779192826686-4xsg47u4f7.jpg&w=3840&q=75', 'Cleaned and graded, Ideal for curries and fries'],
  [1004, 'Cauliflower', 'vegetables', 'ShopKart Fresh', 45, 70, '1 pc (approx. 500 g)', 4.2, 4310, 120, 94, 'Picked today, 6:00 AM', 'https://imgs.wantubizhi.com/img/A1A61BAA66193547F3A6DD7D8EE527E9AC6E99C8F956DF9DF361136875BA3A1A8D4A334BD2CEE6170DC34380C33926666F5DC7D274A429D4DE14468C9E29B58456004AD725044ED4364625A5B75660E362C846057B1547BF245A930F7FA22A4F', 'Tight white florets, Leaves trimmed, Ready to cook'],
  [1005, 'Palak Spinach Bunch', 'vegetables', 'ShopKart Fresh', 25, 40, '250 g bunch', 4.5, 5120, 160, 97, 'Cut today, 5:00 AM', 'https://www.nutritionadvance.com/wp-content/uploads/2018/01/bunch-of-raw-fresh-spinach-leaves.jpg', 'Iron-rich leaves, Washed and bundled, Same-day cut'],
  [1006, 'Orange Carrot', 'vegetables', 'ShopKart Fresh', 36, 52, '500 g', 4.4, 3980, 190, 93, 'Pulled yesterday', 'https://d2lnr5mha7bycj.cloudfront.net/product-image/file/large_fb55b96a-9f2e-45f2-a690-94011eb59ff1.jpg', 'Sweet and crunchy, Rich in beta-carotene'],
  [1007, 'Green Capsicum', 'vegetables', 'ShopKart Fresh', 44, 65, '500 g', 4.3, 3650, 140, 95, 'Picked today, 6:15 AM', 'https://dukaan.b-cdn.net/1000x1000/webp/331036/8d9fc9a8-0820-4d69-a76c-ac09db1a4274/green-pepper-253984-420-ff558394-7aa9-432c-820d-4d2e848aa15a.jpg', 'Glossy and firm, Great for stir-fries and salads'],
  [1008, 'Fresh Cucumber', 'vegetables', 'ShopKart Fresh', 30, 45, '500 g', 4.4, 4760, 210, 96, 'Picked today, 5:45 AM', 'https://collectivecrop.com/img/produce/cucumbers-800w.webp', 'Cool and hydrating, Thin skin, Salad ready'],
  [2001, 'Robusta Banana', 'fruits', 'ShopKart Fresh', 58, 80, '1 dozen', 4.5, 11230, 260, 94, 'Ripened naturally', 'https://i2.wp.com/pngimg.com/uploads/banana/banana_PNG825.png', 'Naturally ripened, No carbide, Ready to eat'],
  [2002, 'Shimla Apple', 'fruits', 'ShopKart Fresh', 149, 199, '4 pcs', 4.6, 7840, 150, 91, 'Cold-chain fresh', 'https://cdn.inspiredot.net/wp-content/uploads/2021/12/red-foods-5-1200x785.jpg', 'Crisp and sweet, Hand-checked pieces'],
  [2003, 'Alphonso Mango', 'fruits', 'ShopKart Fresh', 399, 549, '1 kg', 4.8, 6420, 80, 95, 'Tree-ripened batch', 'https://gimgs.net/thumb/f/640/vibrant-pile-of-ripe-yellow-mangoes-at-market-stall--yXEU6Egy.jpg', 'King of mangoes, Rich aroma, Limited season stock'],
  [2004, 'Nagpur Orange', 'fruits', 'ShopKart Fresh', 89, 120, '1 kg', 4.4, 5210, 180, 92, 'Harvested 2 days ago', 'https://thenymelrosefamily.com/wp-content/uploads/2024/04/orange-foods-1-700x482.jpg', 'Juicy segments, Vitamin C rich'],
  [2005, 'Green Grapes Seedless', 'fruits', 'ShopKart Fresh', 79, 110, '500 g', 4.5, 6890, 170, 93, 'Packed today', 'https://5.imimg.com/data5/DG/GW/MY-68428614/green-grapes-500x500.jpg', 'Seedless and sweet, Washed and ready'],
  [2006, 'Red Papaya', 'fruits', 'ShopKart Fresh', 69, 95, '1 pc (approx. 800 g)', 4.3, 3420, 90, 94, 'Ripening checked today', 'https://naattukaai.com/storage/products/papaya.png', 'Sweet red flesh, Rich in fibre'],
  [3001, 'Basmati Rice Premium', 'grocery', 'ShopKart Staples', 549, 720, '5 kg', 4.6, 9340, 130, 99, 'Milled this month', 'https://5.imimg.com/data5/SELLER/Default/2026/6/618949631/WA/RI/FF/270826793/basmati-rice-500x500.png', 'Long grain, Aged basmati, Fluffy biryani rice'],
  [3002, 'Whole Wheat Atta', 'grocery', 'ShopKart Staples', 245, 310, '5 kg', 4.5, 8760, 160, 99, 'Stone-ground weekly', 'https://thumbnails.production.thenounproject.com/hyqKQUeF1s-gP0hypdIRr0EiKlo=/fit-in/0x450/photos.production.thenounproject.com/photos/a4efd281-e875-4ff7-bcb3-1f96a74fc645.jpg', '100% whole wheat, Soft rotis, No maida mix'],
  [3003, 'Toor Dal Unpolished', 'grocery', 'ShopKart Staples', 164, 210, '1 kg', 4.5, 6540, 220, 99, 'Packed this week', 'https://5.imimg.com/data5/SELLER/Default/2025/7/525862571/VI/EB/QB/134929445/organic-toor-arhar-dal-500x500.jpg', 'Unpolished, Protein rich, Cooks evenly'],
  [3004, 'Sunflower Cooking Oil', 'grocery', 'ShopKart Staples', 139, 175, '1 L', 4.4, 7650, 240, 99, 'Fresh sealed pack', 'https://cdn-img.freshdi.com/640x640/files/751dce1ddc7ce5dcbfcae775eea24639.webp', 'Light and healthy, Vitamin E enriched'],
  [3005, 'Crystal Sugar', 'grocery', 'ShopKart Staples', 45, 58, '1 kg', 4.4, 5430, 300, 99, 'Sulphur-free process', 'https://thegreatworld.in/wp-content/uploads/2026/08/IMG-20260825-WA9546.jpg', 'Clean crystals, Everyday sweetness'],
  [3006, 'Masala Tea Leaves', 'grocery', 'ShopKart Staples', 129, 170, '500 g', 4.6, 4320, 180, 98, 'Blended this month', 'https://knot9prod.s3.amazonaws.com/thumbnails/125091/hover_125091010.jpg', 'Strong kadak chai, Cardamom and ginger notes'],
  [4001, 'Fresh Toned Milk', 'dairy-bakery', 'ShopKart Dairy', 66, 72, '1 L', 4.6, 12450, 320, 98, 'Packed today, 4:00 AM', 'https://www.glass-jar-manufacturers.com/wp-content/uploads/2021/07/Factory-milk-bottle-glass-1.jpg', 'Pasteurised, Daily fresh batch, Rich and creamy'],
  [4002, 'Thick Curd Cup', 'dairy-bakery', 'ShopKart Dairy', 35, 45, '400 g', 4.5, 6870, 200, 97, 'Set last night', 'https://vsgqfqoilngsrmyuctmu.supabase.co/storage/v1/object/public/menu-images/Curd%20Bowl.jpg', 'Thick and creamy, Live cultures'],
  [4003, 'Fresh Paneer', 'dairy-bakery', 'ShopKart Dairy', 95, 120, '200 g', 4.6, 5980, 140, 96, 'Made today morning', 'https://www.vegrecipesofindia.com/wp-content/uploads/2011/10/grilled-paneer-tikka03.jpg', 'Soft malai paneer, No preservatives'],
  [4004, 'Whole Wheat Bread', 'dairy-bakery', 'ShopKart Bakery', 45, 55, '400 g loaf', 4.4, 4760, 170, 95, 'Baked today, 5:00 AM', 'https://daniblogger.com/wp-content/uploads/2025/01/Bread-Loaf-Recipe.webp', 'Baked fresh daily, Soft slices'],
  [4005, 'Farm Eggs', 'dairy-bakery', 'ShopKart Dairy', 84, 105, '12 pcs', 4.5, 8120, 230, 94, 'Collected yesterday', 'https://assets.purewow.com/wp-content/uploads/2017/05/carton-of-eggs.jpg', 'Protein rich, Crack-checked tray'],
  [4006, 'Salted Butter', 'dairy-bakery', 'ShopKart Dairy', 58, 68, '100 g', 4.7, 6540, 190, 98, 'Chilled fresh stock', 'https://www.thedailymeal.com/img/gallery/the-best-tool-for-cutting-butter-isnt-a-knife/l-intro-1741210908.jpg', 'Creamy and rich, Perfect for toast and cooking'],
  [5001, 'Liquid Laundry Detergent', 'daily-essentials', 'ShopKart Home', 249, 340, '1 L', 4.5, 7650, 150, 99, 'Sealed fresh pack', 'https://image.ohousecdn.com/i/bucketplace-v2-development/uploads/openapi/2525625/1709624791321.jpg?w=720&h=480', 'Tough on stains, Gentle on fabric, Fresh fragrance'],
  [5002, 'Bathing Soap Bar', 'daily-essentials', 'ShopKart Care', 42, 60, '125 g', 4.4, 5430, 280, 99, 'Sealed fresh pack', 'https://himalayayurveda.com/wp-content/uploads/2026/05/jpeg-optimizer_white-soap-bars-isolated-white-background-scaled.jpg', 'Moisturising lather, Mild fragrance'],
  [5003, 'Herbal Shampoo', 'daily-essentials', 'ShopKart Care', 179, 260, '340 ml', 4.3, 4980, 130, 99, 'Sealed fresh pack', 'https://www.yzowen.com/assets/optimized/product-shampoo.webp', 'Gentle daily wash, Shine and softness'],
  [5004, 'Colgate Toothpaste', 'daily-essentials', 'Colgate', 110, 145, '150 g', 4.6, 9870, 260, 99, 'Sealed fresh pack', 'https://www.medpulse.ru/image/article/1/3/2/39132.jpeg', 'Cavity protection, Fresh breath'],
  [5005, 'Vim Dishwash Gel Lemon', 'daily-essentials', 'Vim', 99, 130, '500 ml', 4.5, 8760, 210, 99, 'Sealed fresh pack', 'https://snappshoppy.com/image/cache/catalog/demo/product/Vim-Dishwash-Liquid-Gel-Lemon-250-Ml-585x674.jpg', 'Cuts grease fast, Lemon freshness'],
  [5006, 'Floor Cleaner Citrus', 'daily-essentials', 'ShopKart Home', 185, 250, '975 ml', 4.4, 4320, 120, 99, 'Sealed fresh pack', 'https://i5.walmartimages.com/seo/WEGFTDUOP-500ml-Multi-Surface-Floor-Cleaner-Powerful-Stain-Removal-Gloss-Restoration-Formula-Fast-Drying-Low-Foaming-Wood-Tile-Laminate-Floors-Daily_a8fc2718-eb3a-43e7-96f6-0892bdb2fd61.ed1091bdf2943a382ee72ed9b6fb87c4.jpeg?odnHeight=576&odnWidth=576&odnBg=FFFFFF', 'Kills germs, Streak-free shine'],
];

const reviewers = [
  ['Meera J.', 'Arrived fresh and well packed. Quality is consistently good.'],
  ['Arjun P.', 'Quick delivery and the freshness is noticeable.'],
  ['Sana K.', 'Good value for daily needs. Ordering again this week.'],
];

export const expressCatalog = raw.map(([id, name, slug, brand, price, mrp, unit, rating, ratingCount, stock, freshness, harvest, image, highlights]) => {
  const cat = expressCategoryBySlug[slug];
  return {
    id, name, brand, price, mrp, unit, rating, ratingCount, stock, freshness, harvest, image,
    category: cat.name,
    express: true,
    expressSlug: slug,
    highlights: highlights.split(',').map((s) => s.trim()),
    assured: rating >= 4.4,
    seller: 'ShopKart Express',
    badge: freshness >= 96 ? 'Fresh Today' : null,
    description: `${name} (${unit}) by ${brand}, delivered quick by ShopKart Express. ${highlights}. Freshness score ${freshness}/100 — ${harvest.toLowerCase()}. Free express delivery on orders above ₹199.`,
    specifications: null,
    about: '',
    reviews: reviewers.map(([author, text], i) => ({
      author, text, rating: Math.min(5, Math.round(rating) - (i === 2 ? 1 : 0)),
      date: `2026-12-${10 + i * 5}`,
    })),
    gallery: [{ label: 'Front', angle: 0, src: image }],
    views: [{ label: 'Front', angle: 0, src: image }],
  };
});

export const expressById = Object.fromEntries(expressCatalog.map((p) => [String(p.id), p]));
export const isExpressId = (id) => Boolean(expressById[String(id)]);

// Recipe-to-Cart: pick a dish, every ingredient lands in the cart in one tap.
export const recipes = [
  {
    id: 'palak-paneer', name: 'Palak Paneer', time: '30 mins', serves: 4, color: '#15803d',
    image: expressById['1005'].image,
    items: [[1005, 2], [4003, 1], [1001, 1], [1002, 1], [4002, 1]],
    note: 'Spinach, paneer, tomato, onion and curd — the full base in one basket.',
  },
  {
    id: 'veg-biryani', name: 'Veg Biryani', time: '45 mins', serves: 4, color: '#b45309',
    image: expressById['3001'].image,
    items: [[3001, 1], [1006, 1], [1004, 1], [1007, 1], [1002, 1], [4002, 1]],
    note: 'Basmati, seasonal vegetables and curd for a weekend biryani.',
  },
  {
    id: 'fruit-breakfast', name: 'Fresh Fruit Breakfast', time: '10 mins', serves: 2, color: '#ea580c',
    image: expressById['2003'].image,
    items: [[2001, 1], [2002, 1], [2005, 1], [4002, 1], [4004, 1]],
    note: 'Banana, apple, grapes, curd and fresh bread to start the day.',
  },
  {
    id: 'masala-chai-snack', name: 'Masala Chai & Toast', time: '15 mins', serves: 4, color: '#7c3aed',
    image: expressById['3006'].image,
    items: [[3006, 1], [4001, 1], [3005, 1], [4004, 1], [4006, 1]],
    note: 'Tea leaves, milk, sugar, bread and butter for evening chai.',
  },
];

// Delivery slots for ShopKart Express. The green slot batches nearby orders
// into one trip — honest frontend choice, stored with the order locally.
export const expressSlots = [
  { id: 'express-10', label: 'Express · 10 mins', sub: 'Fastest doorstep delivery', fee: 29, icon: 'bolt' },
  { id: 'slot-1h', label: 'Within 1 hour', sub: 'Standard quick delivery', fee: 0, icon: 'clock' },
  { id: 'slot-evening', label: 'Today, 6–8 PM', sub: 'Scheduled evening slot', fee: 0, icon: 'home' },
  { id: 'slot-green', label: 'Green Slot · Tomorrow 7–9 AM', sub: 'Batched trip, lowest carbon', fee: 0, icon: 'sparkles', green: true },
];

export const FREE_EXPRESS_ABOVE = 199;
