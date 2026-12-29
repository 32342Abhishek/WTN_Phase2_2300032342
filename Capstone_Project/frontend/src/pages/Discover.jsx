import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { EmptyState, Icon, Price, ProductCard, ProductImg, RatingPill, SkeletonGrid } from '../components/ui.jsx';
import { setCompare, useCompare } from '../components/Compare.jsx';
import { categoryImages, coupons, discountPct, emiPerMonth, formatINR } from '../data/catalog.js';
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF } from './Info.jsx';

// Separate, own-route pages so every section opens on its own page:
// /deals, /brands, /category/:slug, /help, /compare and a real 404.

function useCountdown() {
  const [left, setLeft] = useState('');
  useEffect(() => {
    const tick = () => {
      const end = new Date(); end.setHours(23, 59, 59, 999);
      const s = Math.max(0, Math.floor((end - Date.now()) / 1000));
      const pad = (n) => String(n).padStart(2, '0');
      setLeft(`${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`);
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  return left;
}

export function Deals() {
  const { products, loadingProducts, toast } = useStore();
  const countdown = useCountdown();
  const deals = useMemo(() => [...products].sort((a, b) => discountPct(b) - discountPct(a)), [products]);
  const under999 = deals.filter((p) => p.price < 999);
  const copy = async (code) => {
    try { await navigator.clipboard.writeText(code); } catch { /* clipboard unavailable */ }
    toast(`Coupon ${code} copied — apply it in your cart`);
  };
  return (
    <main className="page discover">
      <section className="discover-hero deals-hero">
        <span className="hero-tag">ShopKart Value Deals</span>
        <h1>Deals of the Day</h1>
        <p>Biggest price drops across every category, refreshed daily. Prices shown are the live store prices.</p>
        <div className="deals-count"><Icon name="clock" size={18} /> Today&apos;s deals end in <b>{countdown}</b></div>
      </section>
      <section className="section">
        <div className="section-head"><h2>Coupons for you</h2></div>
        <div className="coupon-grid">
          {Object.entries(coupons).map(([code, c]) => (
            <div key={code} className="coupon-card">
              <span className="coupon-code">{code}</span>
              <p>{c.label}</p>
              <button type="button" className="btn btn-small" onClick={() => copy(code)}>
                <Icon name="copy" size={14} /> Copy code
              </button>
            </div>
          ))}
        </div>
      </section>
      <section className="section">
        <div className="section-head"><h2>Biggest discounts</h2>
          <Link className="btn btn-viewall" to="/products?sort=discount">View All</Link></div>
        {loadingProducts ? <SkeletonGrid /> : (
          <div className="grid">{deals.slice(0, 12).map((p) => <ProductCard key={p.id} p={p} showClaimed />)}</div>
        )}
      </section>
      {under999.length > 0 && (
        <section className="section">
          <div className="section-head"><h2>Steals under ₹999</h2></div>
          <div className="grid">{under999.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section>
      )}
    </main>
  );
}

export function Brands() {
  const { products, loadingProducts } = useStore();
  const brands = useMemo(() => {
    const map = new Map();
    products.forEach((p) => {
      const b = map.get(p.brand) || { name: p.brand, count: 0, cover: p, off: 0, cats: new Set() };
      b.count += 1; b.off = Math.max(b.off, discountPct(p)); b.cats.add(p.category);
      if (p.ratingCount > (b.cover.ratingCount || 0)) b.cover = p;
      map.set(p.brand, b);
    });
    return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [products]);
  return (
    <main className="page discover">
      <section className="discover-hero">
        <span className="hero-tag">Official brand stores</span>
        <h1>Shop by Brand</h1>
        <p>Genuine products from brand-authorised sellers, with brand warranty wherever the brand offers one.</p>
      </section>
      {loadingProducts ? <SkeletonGrid /> : (
        <section className="brand-grid" aria-label="All brands">
          {brands.map((b) => (
            <Link key={b.name} to={`/products?brand=${encodeURIComponent(b.name)}`} className="brand-tile"
              aria-label={`Shop ${b.name} products`}>
              <span className="brand-tile-img"><ProductImg p={b.cover} loading="lazy" /></span>
              <b>{b.name}</b>
              <small>{[...b.cats].join(' · ')}</small>
              <span className="brand-tile-meta">{b.count} {b.count === 1 ? 'product' : 'products'}
                {b.off > 0 && <> · up to <em>{b.off}% off</em></>}</span>
            </Link>
          ))}
        </section>
      )}
    </main>
  );
}

// Slug -> category page. "appliances" is its own page (the section users
// could not open): real appliance/home products, not an empty search.
export const CATEGORY_PAGES = {
  electronics: { name: 'Electronics', title: 'Electronics', sub: 'Phones, laptops, TVs, audio and wearables from top brands.' },
  fashion: { name: 'Fashion', title: 'Fashion', sub: 'Everyday clothing, footwear and accessories for everyone.' },
  'home-kitchen': { name: 'Home & Kitchen', title: 'Home & Kitchen', sub: 'Cookware, bedding, furniture and essentials for every room.' },
  appliances: {
    name: 'Home & Kitchen', title: 'Appliances for your home',
    sub: 'Air fryers, mixer grinders, cookware and home appliances that make daily life easier.',
    keywords: ['air fryer', 'mixer', 'cookware', 'chair', 'bedsheet', 'kitchen', 'dryer'],
  },
  beauty: { name: 'Beauty', title: 'Beauty & Personal Care', sub: 'Skincare, makeup and grooming from trusted brands.' },
  sports: { name: 'Sports', title: 'Sports & Fitness', sub: 'Gear for home workouts, yoga, cricket and more.' },
  books: { name: 'Books', title: 'Books', sub: 'Bestsellers and timeless reads, delivered to your door.' },
};
export const categorySlug = (name) => Object.entries(CATEGORY_PAGES)
  .find(([, v]) => v.name === name && !v.keywords)?.[0] || 'electronics';

export function CategoryPage() {
  const { slug } = useParams();
  const { products, loadingProducts } = useStore();
  const page = CATEGORY_PAGES[slug];
  const [sort, setSort] = useState('popularity');
  const items = useMemo(() => {
    if (!page) return [];
    let list = products.filter((p) => p.category === page.name);
    if (page.keywords) {
      const matched = list.filter((p) => page.keywords.some((k) =>
        `${p.name} ${p.category}`.toLowerCase().includes(k)));
      const extra = products.filter((p) => p.category === 'Beauty'
        && page.keywords.some((k) => p.name.toLowerCase().includes(k)));
      list = [...matched, ...extra.filter((p) => !matched.includes(p))];
      if (!list.length) list = products.filter((p) => p.category === page.name);
    }
    const by = {
      popularity: (a, b) => b.ratingCount - a.ratingCount,
      'price-low': (a, b) => a.price - b.price,
      'price-high': (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating,
      discount: (a, b) => discountPct(b) - discountPct(a),
    };
    return [...list].sort(by[sort] || by.popularity);
  }, [products, page, sort]);
  if (!page) return <NotFound />;
  const cover = categoryImages[page.name];
  return (
    <main className="page discover">
      <p className="breadcrumb"><Link to="/">Home</Link> › <Link to="/categories">Categories</Link> › <span>{page.title}</span></p>
      <section className="category-hero">
        <div>
          <h1>{page.title}</h1>
          <p>{page.sub}</p>
          <span className="category-count">{items.length} {items.length === 1 ? 'product' : 'products'} · Free delivery above ₹499</span>
        </div>
        {cover && <img src={cover} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
      </section>
      <nav className="category-pills" aria-label="All categories">
        {Object.entries(CATEGORY_PAGES).map(([s, v]) => (
          <Link key={s} to={`/category/${s}`} className={s === slug ? 'on' : ''}>{v.title}</Link>
        ))}
        <Link to="/deals">Deals</Link>
        <Link to="/brands">Brands</Link>
      </nav>
      <div className="sort-tabs sort-bar" role="tablist" aria-label="Sort products">
        <span className="sort-label">Sort By</span>
        {[['popularity', 'Popularity'], ['price-low', 'Price: Low to High'], ['price-high', 'Price: High to Low'],
          ['rating', 'Rating'], ['discount', 'Discount']].map(([value, label]) => (
          <button key={value} type="button" role="tab" aria-selected={sort === value}
            className={sort === value ? 'on' : ''} onClick={() => setSort(value)}>{label}</button>
        ))}
      </div>
      {loadingProducts ? <SkeletonGrid /> : items.length === 0 ? (
        <EmptyState icon="search" title="No products here yet">
          <p>Browse the full store while we stock this section.</p>
          <Link className="btn btn-primary" to="/products">Browse all products</Link>
        </EmptyState>
      ) : <div className="grid">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
    </main>
  );
}

const HELP_TOPICS = [
  ['Orders & Tracking', 'truck', [
    ['How do I track my order?', 'Open My Orders and tap Track / Details. You will see each stage — Order Placed, Confirmed, Shipped, Out for Delivery and Delivered.'],
    ['Can I cancel an order?', 'Yes, from My Orders while the order is still being prepared. Refunds go to your original payment method in 3–5 days.'],
    ['How long does delivery take?', 'Estimates are shown on every product page after you enter your pincode, and confirmed at checkout. Most orders arrive within 2–5 business days.'],
  ]],
  ['Payments & EMI', 'card', [
    ['What payment methods can I use?', 'UPI, credit / debit card (verified with a secure payment OTP), netbanking and Cash on Delivery.'],
    ['How does No-Cost EMI work?', 'On eligible products you can split the price into monthly instalments at checkout. The product page EMI calculator shows the monthly amount for 3, 6, 9 or 12 months.'],
    ['Is my payment secure?', 'Card and UPI payments are verified with a one-time password sent to your registered email or phone before the order is placed.'],
  ]],
  ['Returns & Refunds', 'refresh', [
    ['How do returns work?', 'Most items can be returned within 7 days of delivery from My Orders, for a refund or replacement.'],
    ['When will I get my refund?', 'Refunds are processed to the original payment method within 3–5 business days of the returned item reaching us.'],
  ]],
  ['Account, OTP & Wishlist', 'user', [
    ['Why do I get an OTP at login?', 'Login and payment OTPs keep your account safe. The code is sent to your registered email or phone and expires in a few minutes.'],
    ['Where is my wishlist?', 'Tap the heart on any product to save it, then open Wishlist from your account menu or the bottom bar on mobile.'],
    ['How do I compare products?', 'Tap Compare on any product card (up to 4 products), then open the Compare page to see price, rating, EMI and highlights side by side.'],
  ]],
];

export function Help() {
  return (
    <main className="page discover">
      <section className="discover-hero">
        <span className="hero-tag">24x7 Customer Care</span>
        <h1>Help Centre</h1>
        <p>Answers to the questions shoppers ask most — orders, payments, returns and your account.</p>
        <div className="info-hero-actions">
          <a className="btn btn-primary" href={`mailto:${CONTACT_EMAIL}`}><Icon name="mail" size={16} /> {CONTACT_EMAIL}</a>
          <a className="btn" href={CONTACT_PHONE_HREF}><Icon name="phone" size={16} /> {CONTACT_PHONE}</a>
        </div>
      </section>
      {HELP_TOPICS.map(([title, icon, faqs]) => (
        <section key={title} className="section">
          <div className="section-head"><h2><Icon name={icon} size={20} /> {title}</h2></div>
          {faqs.map(([q, a]) => (
            <details key={q} className="info-faq"><summary>{q}</summary><p>{a}</p></details>
          ))}
        </section>
      ))}
      <section className="section info-contact-band">
        <div><h2>Still need help?</h2>
          <p className="muted">Send us a message and we usually reply within one business day.</p></div>
        <div className="info-hero-actions">
          <Link className="btn btn-primary" to="/contact">Contact us</Link>
          <Link className="btn" to="/orders">Track your order</Link>
        </div>
      </section>
    </main>
  );
}

export function ComparePage() {
  const ids = useCompare();
  const { productById, addToCart, toggleWishlist, inWishlist } = useStore();
  const items = ids.map(productById).filter(Boolean);
  if (items.length < 2) {
    return (
      <main className="page discover">
        <EmptyState icon="layers" title="Compare products side by side">
          <p>{items.length === 1
            ? 'One product selected — add at least one more with the Compare button on any product card.'
            : 'Tap Compare on any product card (up to 4 products) and they will appear here side by side.'}</p>
          <Link className="btn btn-primary" to="/products">Browse products</Link>
        </EmptyState>
        {items.length === 1 && <div className="grid compare-single"><ProductCard p={items[0]} /></div>}
      </main>
    );
  }
  const bestPrice = Math.min(...items.map((p) => p.price));
  const bestRating = Math.max(...items.map((p) => Number(p.rating)));
  const rows = [
    ['Price', (p) => <><Price p={p} />{p.price === bestPrice && <span className="compare-best">Lowest price</span>}</>],
    ['Rating', (p) => <span className="compare-rating"><RatingPill rating={p.rating} />
      <small>{Number(p.ratingCount).toLocaleString('en-IN')} ratings</small>
      {Number(p.rating) === bestRating && <span className="compare-best">Top rated</span>}</span>],
    ['Brand', (p) => p.brand],
    ['Category', (p) => p.category],
    ['Discount', (p) => `${discountPct(p)}% off (M.R.P. ${formatINR(p.mrp)})`],
    ['EMI from', (p) => `${formatINR(emiPerMonth(p.price))}/month`],
    ['Stock', (p) => (p.stock <= 0 ? 'Out of stock' : p.stock < 30 ? `Only ${p.stock} left` : 'In stock')],
    ['Highlights', (p) => (
      <ul className="compare-highlights">{(p.highlights || []).slice(0, 5).map((h) => <li key={h}>{h}</li>)}</ul>
    )],
  ];
  return (
    <main className="page discover">
      <p className="breadcrumb"><Link to="/">Home</Link> › <span>Compare</span></p>
      <div className="results-head"><h1>Compare {items.length} products</h1>
        <button type="button" className="link" onClick={() => setCompare([])}>Clear all</button></div>
      <div className="compare-wrap">
        <table className="compare-table">
          <thead><tr><th aria-label="Feature" />{items.map((p) => (
            <th key={p.id}>
              <Link to={`/product/${p.id}`} className="compare-head-img"><ProductImg p={p} /></Link>
              <Link to={`/product/${p.id}`} className="compare-head-name">{p.name}</Link>
              <div className="compare-head-actions">
                <button type="button" className="btn btn-cart btn-small" disabled={p.stock <= 0}
                  onClick={() => addToCart(p.id)}><Icon name="cart" size={15} /> Add to Cart</button>
                <button type="button" className="btn btn-small" onClick={() => toggleWishlist(p.id)}>
                  <Icon name="heart" size={15} filled={inWishlist(p.id)} /> Wishlist</button>
                <button type="button" className="link"
                  onClick={() => setCompare(ids.filter((i) => String(i) !== String(p.id)))}>Remove</button>
              </div>
            </th>
          ))}</tr></thead>
          <tbody>
            {rows.map(([label, render]) => (
              <tr key={label}><th scope="row">{label}</th>{items.map((p) => <td key={p.id}>{render(p)}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

export function NotFound() {
  return (
    <main className="page discover">
      <EmptyState icon="search" title="This page could not be found">
        <p>The link may have moved. Try one of these instead:</p>
        <div className="info-hero-actions" style={{ justifyContent: 'center' }}>
          <Link className="btn btn-primary" to="/">Go to Home</Link>
          <Link className="btn" to="/products">Shop all products</Link>
          <Link className="btn" to="/deals">Today&apos;s Deals</Link>
          <Link className="btn" to="/help">Help Centre</Link>
        </div>
      </EmptyState>
    </main>
  );
}
