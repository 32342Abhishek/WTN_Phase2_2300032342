import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api.js';
import { useStore } from '../context/StoreContext.jsx';
import { Assured, Icon, imgFallback, Price, ProductCard, ProductImg, ProductTile, RatingPill, ScrollRail, SkeletonGrid } from '../components/ui.jsx';
import { categoryImages, coupons, discountPct, formatINR, heroImages } from '../data/catalog.js';
import { ExpressStrip } from './Express.jsx';

const SLIDE_MS = 4500;
const slides = [
  { tag: 'Big Saving Days', title: 'Up to 80% Off', sub: 'boAt, Sony, JBL and more top electronics brands', price: 'True wireless earbuds from ₹1,299', cta: 'Shop Electronics', to: '/products?cat=Electronics', cat: 'Electronics' },
  { tag: 'New Launch', title: 'Apple iPhone 15', sub: 'A16 Bionic chip, 48MP camera, Dynamic Island', price: 'From ₹65,999 · No-Cost EMI available', cta: 'Buy Now', to: '/product/1', cat: 'Electronics' },
  { tag: 'Fashion Sale', title: 'Styles From ₹599', sub: "Nike, Levi's, Bewakoof and AND — trending this season", price: 'Extra savings with FIRST10', cta: 'Shop Fashion', to: '/products?cat=Fashion', cat: 'Fashion' },
  { tag: 'Home Makeover', title: 'Up to 58% Off', sub: 'Prestige, Pigeon and Philips for your kitchen', price: 'Cookware and appliances from ₹999', cta: 'Shop Home & Kitchen', to: '/products?cat=Home%20%26%20Kitchen', cat: 'Home & Kitchen' },
];
const slideBg = (i) => (i % 2 === 0 ? heroImages[i / 2] || heroImages[0] : categoryImages[slides[i].cat] || heroImages[1]);

// Category feed tabs (icon + label, active underline) — ShopKart's own set.
const FEED_TABS = [
  { key: 'For You', label: 'For You', icon: 'sparkles' },
  { key: 'Fashion', label: 'Fashion', icon: 'shirt' },
  { key: 'Electronics', label: 'Electronics', icon: 'smartphone' },
  { key: 'Beauty', label: 'Beauty', icon: 'gift' },
  { key: 'Home & Kitchen', label: 'Home & Kitchen', icon: 'home' },
  { key: 'Sports', label: 'Sports', icon: 'activity' },
  { key: 'Books', label: 'Books', icon: 'book' },
  { key: 'Top Rated', label: 'Top Rated', icon: 'star' },
  { key: 'Deals', label: 'Deals', icon: 'percent' },
];

// Styled TEXT wordmarks only (no brand logos / trade dress copied).
const brandStyles = {
  Apple: { fontFamily: 'Georgia, serif', letterSpacing: '.5px' },
  HP: { fontStyle: 'italic' },
  boAt: { letterSpacing: '-.5px' },
  Sony: { letterSpacing: '3px', fontFamily: 'Georgia, serif' },
  Noise: { letterSpacing: '2px', textTransform: 'uppercase' },
  Nike: { fontStyle: 'italic', letterSpacing: '1px' },
  "Levi's": { fontFamily: 'Georgia, serif' },
  Philips: { letterSpacing: '1px' },
  JBL: { letterSpacing: '3px' },
  Prestige: { fontFamily: 'Georgia, serif' },
  Lakmé: { fontFamily: 'Georgia, serif', letterSpacing: '2px' },
  Minimalist: { letterSpacing: '2px', fontWeight: 500 },
  Penguin: { fontFamily: 'Georgia, serif' },
};
const brandOrder = ['Apple', 'Sony', 'HP', 'boAt', 'JBL', 'Noise', 'Nike', "Levi's", 'Philips',
  'Prestige', 'Pigeon', 'Lakmé', 'Minimalist', 'Bewakoof', 'AND', 'WildHorn', 'Bombay Dyeing',
  'Green Soul', 'Boldfit', 'Kore', 'SG', 'Penguin', 'Jaico'];

function useCountdown() {
  const [parts, setParts] = useState(['00', '00', '00']);
  useEffect(() => {
    const tick = () => {
      const now = new Date(); const end = new Date(now); end.setHours(24, 0, 0, 0);
      const s = Math.max(0, Math.floor((end - now) / 1000));
      setParts([Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60]
        .map((n) => String(n).padStart(2, '0')));
    };
    tick(); const t = setInterval(tick, 1000); return () => clearInterval(t);
  }, []);
  return parts;
}

function SectionHead({ title, sub, to, children }) {
  return (
    <div className="section-head">
      <h2>{title}{sub && <span className="sub">{sub}</span>}</h2>
      {children}
      {to && <Link className="btn btn-viewall" to={to}>View All</Link>}
    </div>
  );
}

function Rail({ title, sub, items, to, className = '' }) {
  if (!items.length) return null;
  return (
    <section className={`section ${className}`}>
      <SectionHead title={title} sub={sub} to={to} />
      <ScrollRail>{items.map((p) => <ProductTile key={p.id} p={p} />)}</ScrollRail>
    </section>
  );
}

// Masonry feed card: varied image aspect by position, rating pill, 2-line
// title, price block, bank-offer line, Assured badge, wishlist heart.
const ASPECTS = ['3 / 4', '4 / 5', '3 / 4', '2 / 3', '4 / 5', '3 / 4', '3 / 4', '4 / 5'];
export function MasonryCard({ p, index = 0 }) {
  const { toggleWishlist, inWishlist } = useStore();
  const wished = inWishlist(p.id);
  const bankPrice = Math.round(p.price * 0.9);
  return (
    <article className="m-card">
      <button type="button" className={`heart m-heart${wished ? ' active' : ''}`}
        onClick={() => toggleWishlist(p.id)}
        aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}>
        <Icon name="heart" size={17} filled={wished} />
      </button>
      {discountPct(p) >= 40 && <span className="badge-best m-badge">{discountPct(p)}% OFF</span>}
      <Link to={`/product/${p.id}`} className="m-img" style={{ aspectRatio: ASPECTS[index % ASPECTS.length] }}>
        <ProductImg p={p} loading="lazy" />
      </Link>
      <div className="m-body">
        <div className="m-rating">
          <RatingPill rating={p.rating} />
          <span className="muted">({Number(p.ratingCount).toLocaleString('en-IN')})</span>
        </div>
        <Link to={`/product/${p.id}`} className="m-name" title={p.name}>{p.name}</Link>
        <Price p={p} />
        <div className="m-bank">{formatINR(bankPrice)} with Bank offer</div>
        {p.stock <= 0 && <div className="m-low">Out of stock</div>}
      </div>
    </article>
  );
}

function ColorRail({ title, items, labels, className, to }) {
  if (!items.length) return null;
  return (
    <section className={`section color-rail ${className}`}>
      <div className="color-rail-head"><h2>{title}</h2>{to && <Link to={to} className="color-rail-all">View All <Icon name="chevronRight" size={14} /></Link>}</div>
      <ScrollRail>
        {items.map((p, i) => (
          <Link key={p.id} to={`/product/${p.id}`} className="color-card" title={p.name}>
            <span className="color-card-img"><ProductImg p={p} loading="lazy" /></span>
            <span className="color-card-label">{labels ? labels[i % labels.length] : p.brand}</span>
            <span className="color-card-offer">{discountPct(p)}% off · {formatINR(p.price)}</span>
          </Link>
        ))}
      </ScrollRail>
    </section>
  );
}

function CouponCards() {
  const { toast } = useStore();
  const [copied, setCopied] = useState('');
  const copy = async (code) => {
    try { await navigator.clipboard.writeText(code); } catch {
      const ta = document.createElement('textarea');
      ta.value = code; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch { /* clipboard unavailable */ }
      ta.remove();
    }
    setCopied(code);
    toast(`Coupon ${code} copied — apply it in your cart`);
    setTimeout(() => setCopied((c) => (c === code ? '' : c)), 2200);
  };
  return (
    <section className="section">
      <SectionHead title="Coupons & Offers for You" to="/cart" />
      <div className="coupon-cards">
        {Object.entries(coupons).map(([code, c]) => (
          <div key={code} className="coupon-card">
            <Icon name="tag" size={22} />
            <div className="coupon-code">{code}</div>
            <p>{c.label}</p>
            <button type="button" className={`btn btn-small ${copied === code ? 'btn-copied' : 'btn-primary'}`}
              onClick={() => copy(code)}>
              <Icon name={copied === code ? 'check' : 'copy'} size={14} />
              {copied === code ? 'Copied' : 'Copy Code'}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

// Rate products from your orders / recently viewed. Submits through the
// same review API as the product page; falls back to the same local
// storage the product page reads, so the review shows there too.
function RatingsReviews({ items }) {
  const { user, online, toast } = useStore();
  const [state, setState] = useState({}); // id -> {rating, text, done, busy}
  if (!items.length) return null;
  const set = (id, patch) => setState((s) => ({ ...s, [id]: { rating: 0, text: '', ...(s[id] || {}), ...patch } }));
  const submit = async (p) => {
    const cur = state[p.id] || {};
    if (!cur.rating) { toast('Tap the stars to rate this product', 'info'); return; }
    set(p.id, { busy: true });
    const r = {
      author: user?.name || 'Guest Customer', rating: cur.rating,
      text: (cur.text || '').trim() || 'Rated on ShopKart',
      date: new Date().toISOString().slice(0, 10),
    };
    let saved = false;
    if (online && /^\d+$/.test(String(p.id))) {
      try {
        await api.post(`/api/products/${p.id}/reviews`,
          { userName: r.author, rating: r.rating, comment: r.text, title: '' });
        saved = true;
      } catch { /* fall through to local save */ }
    }
    if (!saved) {
      try {
        const key = `sk_reviews_${p.id}`;
        const prev = JSON.parse(localStorage.getItem(key) || '[]');
        localStorage.setItem(key, JSON.stringify([r, ...prev]));
      } catch { /* storage unavailable */ }
    }
    set(p.id, { busy: false, done: true });
    toast('Thanks! Your review is now live.');
  };
  return (
    <section className="section">
      <SectionHead title="Ratings & Reviews" sub="How was your purchase? Rate it in seconds" />
      <div className="rr-grid">
        {items.map((p) => {
          const cur = state[p.id] || { rating: 0, text: '' };
          return (
            <article key={p.id} className="rr-card">
              <Link to={`/product/${p.id}`} className="rr-thumb"><ProductImg p={p} loading="lazy" /></Link>
              <div className="rr-body">
                <Link to={`/product/${p.id}`} className="rr-name" title={p.name}>{p.name}</Link>
                <span className="muted small">{p.brand} · {formatINR(p.price)}</span>
                {cur.done ? (
                  <p className="rr-done"><Icon name="checkCircle" size={16} /> You rated this {cur.rating} star{cur.rating > 1 ? 's' : ''}. Thank you!</p>
                ) : (
                  <>
                    <div className="rr-stars" role="radiogroup" aria-label={`Rate ${p.name}`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button key={n} type="button" role="radio" aria-checked={cur.rating === n}
                          aria-label={`${n} star${n > 1 ? 's' : ''}`}
                          className={n <= cur.rating ? 'on' : ''}
                          onClick={() => set(p.id, { rating: n })}>
                          <Icon name="star" size={24} filled={n <= cur.rating} strokeWidth={1.4} />
                        </button>
                      ))}
                      <span className="rr-label">{['', 'Very poor', 'Poor', 'Good', 'Very good', 'Excellent'][cur.rating] || 'Tap to rate'}</span>
                    </div>
                    <div className="rr-row">
                      <input value={cur.text} placeholder="Write a short review (optional)"
                        onChange={(e) => set(p.id, { text: e.target.value })}
                        aria-label={`Review for ${p.name}`} />
                      <button type="button" className="btn btn-primary btn-small"
                        disabled={cur.busy} onClick={() => submit(p)}>
                        {cur.busy ? 'Posting…' : 'Submit'}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default function Home() {
  const { products: allProducts, loadingProducts, recent, wishlist, productById, user, categoriesList, myOrders } = useStore();
  const products = useMemo(() => allProducts.filter((p) => !p.express), [allProducts]);
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [feedTab, setFeedTab] = useState('For You');
  const feedRef = useRef(null);
  const countdown = useCountdown();

  useEffect(() => {
    if (paused) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setInterval(() => setSlide((s) => (s + 1) % slides.length), SLIDE_MS);
    return () => clearInterval(t);
  }, [paused]);

  const deals = useMemo(() => [...products].sort((a, b) => discountPct(b) - discountPct(a)).slice(0, 10), [products]);
  const topRated = useMemo(() => [...products].sort((a, b) => b.rating - a.rating || b.ratingCount - a.ratingCount).slice(0, 10), [products]);
  const recentItems = useMemo(() => recent.map(productById).filter(Boolean).slice(0, 10), [recent, productById]);
  const wishlistItems = useMemo(() => wishlist.map(productById).filter(Boolean).slice(0, 10), [wishlist, productById]);

  // "For You" feed: products from categories/brands the shopper viewed or
  // wishlisted first, then popular + well-rated picks. Category tabs
  // filter the same feed in place; Top Rated / Deals re-sort it.
  const feedItems = useMemo(() => {
    if (feedTab === 'Top Rated') return [...products].sort((a, b) => b.rating - a.rating || b.ratingCount - a.ratingCount).slice(0, 15);
    if (feedTab === 'Deals') return [...products].sort((a, b) => discountPct(b) - discountPct(a)).slice(0, 15);
    if (feedTab !== 'For You') return products.filter((p) => p.category === feedTab).slice(0, 15);
    const seen = [...recentItems, ...wishlistItems];
    const cats = new Set(seen.map((p) => p.category));
    const brands = new Set(seen.map((p) => p.brand));
    const score = (p) => (cats.has(p.category) ? 2 : 0) + (brands.has(p.brand) ? 2 : 0)
      + p.rating + Math.min(2, p.ratingCount / 20000);
    return [...products].sort((a, b) => score(b) - score(a)).slice(0, 15);
  }, [feedTab, products, recentItems, wishlistItems]);

  const suggested = useMemo(() => {
    const feedIds = new Set(feedItems.map((p) => String(p.id)));
    const rest = [...products]
      .sort((a, b) => b.ratingCount - a.ratingCount)
      .filter((p) => !feedIds.has(String(p.id)));
    return (rest.length >= 6 ? rest : [...products].sort((a, b) => b.ratingCount - a.ratingCount)).slice(0, 10);
  }, [products, feedItems]);

  const stillLooking = recentItems.length ? recentItems : wishlistItems.length ? wishlistItems : topRated.slice(0, 8);
  const firstName = user?.name?.split(' ')[0];

  const brands = useMemo(() => {
    const counts = {};
    const maxOff = {};
    const cover = {};
    products.forEach((p) => {
      if (!p.brand) return;
      counts[p.brand] = (counts[p.brand] || 0) + 1;
      maxOff[p.brand] = Math.max(maxOff[p.brand] || 0, discountPct(p));
      if (!cover[p.brand] || p.ratingCount > cover[p.brand].ratingCount) cover[p.brand] = p;
    });
    return Object.keys(counts)
      .sort((a, b) => (brandOrder.indexOf(a) === -1 ? 99 : brandOrder.indexOf(a))
        - (brandOrder.indexOf(b) === -1 ? 99 : brandOrder.indexOf(b)) || a.localeCompare(b))
      .map((name) => ({ name, count: counts[name], off: maxOff[name], cover: cover[name] }));
  }, [products]);

  // Recently viewed stores: brands (then categories) from viewed/wishlisted
  // products; falls back to spotlight brands for a first visit.
  const stores = useMemo(() => {
    const seen = new Map();
    [...recentItems, ...wishlistItems].forEach((p) => {
      if (p.brand && !seen.has(p.brand)) {
        seen.set(p.brand, { name: p.brand, sub: `${p.category} store`, cover: p, to: `/products?brand=${encodeURIComponent(p.brand)}` });
      }
    });
    if (seen.size < 4) {
      brands.forEach((b) => {
        if (!seen.has(b.name)) {
          seen.set(b.name, { name: b.name, sub: b.off > 0 ? `Up to ${b.off}% off` : 'Official store', cover: b.cover, to: `/products?brand=${encodeURIComponent(b.name)}` });
        }
      });
    }
    return [...seen.values()].slice(0, 8);
  }, [recentItems, wishlistItems, brands]);

  // Products to rate: delivered orders first, then any order, then viewed.
  const reviewItems = useMemo(() => {
    const pick = (orders) => orders.flatMap((o) => (o.items || []).map((i) => productById(i.id)).filter(Boolean));
    const delivered = pick(myOrders.filter((o) => o.status === 'DELIVERED'));
    const ordered = pick(myOrders);
    const pool = delivered.length ? delivered : ordered.length ? ordered : recentItems.length ? recentItems : topRated;
    const seen = new Set();
    return pool.filter((p) => (seen.has(String(p.id)) ? false : seen.add(String(p.id)))).slice(0, 3);
  }, [myOrders, productById, recentItems, topRated]);

  const feedTitle = feedTab === 'For You' ? 'Picked For You'
    : feedTab === 'Top Rated' ? 'Top Rated by Customers'
    : feedTab === 'Deals' ? 'Biggest Deals Right Now'
    : `Best of ${feedTab}`;
  const feedTo = feedTab === 'For You' ? '/products'
    : feedTab === 'Top Rated' ? '/products?sort=rating'
    : feedTab === 'Deals' ? '/products?sort=discount'
    : `/products?cat=${encodeURIComponent(feedTab)}`;

  const pickTab = (key) => {
    setFeedTab(key);
    feedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="page home-page">
      {loadingProducts ? (
        <section className="section"><SectionHead title="Loading products…" /><SkeletonGrid /></section>
      ) : (
        <>
          {/* Banner carousel first (laptop video): 3 promo banners + dots */}
          <section className="banner-carousel"
            onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
            aria-roledescription="carousel" aria-label="Featured offers">
            <div className="banner-track">
              {[0, 1, 2].map((off) => {
                const i = (slide + off) % slides.length;
                const sl = slides[i];
                return (
                  <Link key={`${sl.tag}-${off}`} to={sl.to} className="promo-banner" aria-label={`${sl.tag}: ${sl.title}`}>
                    <img className="promo-banner-bg" alt="" aria-hidden="true" src={slideBg(i)}
                      onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                    <span className="promo-banner-shade" aria-hidden="true" />
                    <span className="promo-banner-text">
                      <span className="hero-tag">{sl.tag}</span>
                      <b>{sl.title}</b>
                      <small>{sl.sub}</small>
                      <span className="promo-banner-price">{sl.price}</span>
                      <span className="promo-banner-cta">{sl.cta} <Icon name="chevronRight" size={14} /></span>
                    </span>
                  </Link>
                );
              })}
            </div>
            <div className="banner-dots" role="tablist" aria-label="Offer slides">
              {slides.map((sl, i) => (
                <button key={sl.tag} type="button" role="tab" aria-selected={i === slide}
                  className={i === slide ? 'on' : ''} onClick={() => setSlide(i)}
                  aria-label={`Slide ${i + 1}: ${sl.tag}`} />
              ))}
            </div>
          </section>

          {/* On everybody's list (pink section, 4 offer cards) */}
          <section className="everybody-list" aria-label="On everybody's list">
            <h2>On everybody&apos;s list</h2>
            <div className="everybody-panel">
              {[
                ['Comfy Feels', 'Fashion from ₹599', '/products?cat=Fashion', 8],
                ['Top Brands', 'Up to 71% Off', '/brands', 3],
                ['Top Collection', 'Rated 4.5 & above', '/products?sort=rating', 20],
                ['Best Deal', 'Under ₹499', '/deals', 14],
              ].map(([label, offer, to, coverId], i) => {
                const cover = productById(coverId) || [stillLooking, deals, topRated, suggested][i]?.[0] || products[i];
                return (
                  <Link key={label} to={to} className="everybody-card">
                    <span className="everybody-img">{cover && <ProductImg p={cover} loading="lazy" />}</span>
                    <span className="everybody-label">{label}</span>
                    <b>{offer}</b>
                  </Link>
                );
              })}
            </div>
          </section>

          <ExpressStrip />

          {/* Brands in spotlight */}
          <section className="section">
            <SectionHead title="Brands in Spotlight" sub="Official stores, genuine products" to="/brands" />
            <div className="spotlight-grid">
              {brands.slice(0, 4).map((b) => (
                <Link key={b.name} to={`/products?brand=${encodeURIComponent(b.name)}`} className="spotlight-tile"
                  aria-label={`Shop ${b.name} products`}>
                  <span className="spotlight-img">{b.cover && <ProductImg p={b.cover} loading="lazy" />}</span>
                  <span className="spotlight-name" style={brandStyles[b.name] || {}}>{b.name}</span>
                  <small>{b.off > 0 ? `Up to ${b.off}% off` : 'Shop now'} · {b.count} {b.count === 1 ? 'product' : 'products'}</small>
                </Link>
              ))}
            </div>
          </section>

          {/* Service icon row */}
          <nav className="service-icon-row" aria-label="ShopKart services">
            {[
              ['card', 'Credit Card', '/services/loans'],
              ['clock', 'Pay Later', '/services/loans'],
              ['wallet', 'Loans', '/services/loans'],
              ['plane', 'Flights', '/services/travel'],
              ['gift', 'Gift Cards', '/services/value'],
              ['percent', 'Deals', '/deals'],
              ['store', 'Sell on ShopKart', '/register'],
              ['layers', 'Compare', '/compare'],
            ].map(([icon, label, to]) => (
              <Link key={label} to={to} className="service-icon-item">
                <span className="service-icon-badge"><Icon name={icon} size={24} strokeWidth={1.6} /></span>
                <span>{label}</span>
              </Link>
            ))}
          </nav>
          <div className="offer-strip">
            <span><Icon name="tag" size={15} /><b>FIRST10</b> 10% off up to ₹500 on your first order</span>
            <span><Icon name="bank" size={15} />10% instant discount on HDFC Bank cards*</span>
            <span><Icon name="percent" size={15} /><b>FESTIVE20</b> 20% off up to ₹2,000</span>
            <span><Icon name="truck" size={15} />Free delivery above {formatINR(499)}</span>
          </div>

          {/* Trending searches */}
          <nav className="trending-chips" aria-label="Trending searches">
            <span className="trending-label"><Icon name="bolt" size={15} /> Trending</span>
            {['iPhone 15', 'Earbuds', 'Smartwatch', 'Running Shoes', 'Air Fryer', 'Lipstick', 'Yoga Mat', 'Atomic Habits'].map((q) => (
              <Link key={q} to={`/products?q=${encodeURIComponent(q)}`} className="trending-chip">{q}</Link>
            ))}
          </nav>

          {/* Shop by mood — colourful collections */}
          <section className="section mood-section">
            <SectionHead title="Shop by Mood" sub="Collections for every kind of day" to="/categories" />
            <div className="mood-grid">
              {[
                ['Work From Home', 'Chair, laptop & more', '/products?q=chair', 'mood-teal', 13],
                ['Fitness Morning', 'Mats, dumbbells, shoes', '/products?cat=Sports', 'mood-coral', 17],
                ['Glow Up', 'Serums & lipsticks', '/products?cat=Beauty', 'mood-pink', 15],
                ['Kitchen Upgrade', 'Fryers, mixers, cookware', '/category/appliances', 'mood-amber', 11],
                ['Weekend Reads', 'Bestsellers under ₹499', '/products?cat=Books', 'mood-violet', 21],
                ['Style Refresh', 'Denim, tees & dresses', '/products?cat=Fashion', 'mood-blue', 24],
              ].map(([label, sub, to, cls, coverId]) => {
                const cover = productById(coverId);
                return (
                  <Link key={label} to={to} className={`mood-card ${cls}`}>
                    <span className="mood-text"><b>{label}</b><small>{sub}</small>
                      <span className="mood-cta">Explore <Icon name="chevronRight" size={13} /></span></span>
                    {cover && <span className="mood-img"><ProductImg p={cover} loading="lazy" /></span>}
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Brand marquee */}
          <div className="brand-marquee" aria-label="Top brands on ShopKart">
            <div className="brand-marquee-track">
              {[...brands, ...brands].map((b, i) => (
                <Link key={`${b.name}-${i}`} to={`/products?brand=${encodeURIComponent(b.name)}`}
                  className="brand-marquee-item" style={brandStyles[b.name] || {}}>{b.name}</Link>
              ))}
            </div>
          </div>

          {/* Masonry product feed */}
          <section className="section feed-section feed-first" ref={feedRef}>
            <SectionHead title={feedTitle}
              sub={feedTab === 'For You' ? 'Based on what you viewed and loved' : 'Fresh picks, honest prices'}
              to={feedTo} />
            <div className="masonry">
              {feedItems.map((p, i) => <MasonryCard key={p.id} p={p} index={i} />)}
            </div>
            {feedItems.length === 0 && <p className="muted">No products in this category yet.</p>}
          </section>

          {/* Still looking for these? */}
          <Rail className="still-rail"
            title={firstName ? `${firstName}, still looking for these?` : 'Still looking for these?'}
            items={stillLooking} to="/products" />

          {/* Deals countdown rail */}
          <section className="section">
            <SectionHead title="Deals of the Day" sub="Best discounts, refreshed daily" to="/deals">
              <span className="countdown">
                <Icon name="clock" size={17} /> Ends in
                <span className="count-boxes" aria-label={`Ends in ${countdown.join(':')}`}>
                  {countdown.map((n, i) => (
                    <React.Fragment key={i}>{i > 0 && <em>:</em>}<b>{n}</b></React.Fragment>
                  ))}
                </span>
              </span>
            </SectionHead>
            <ScrollRail className="rail-cards">
              {deals.map((p) => <ProductCard key={p.id} p={p} showClaimed />)}
            </ScrollRail>
          </section>

          {/* Suggested for you */}
          <section className="section feed-section">
            <SectionHead title="Suggested For You" sub="Popular with shoppers like you" to="/products?sort=rating" />
            <div className="masonry">
              {suggested.map((p, i) => <MasonryCard key={p.id} p={p} index={i + 3} />)}
            </div>
          </section>

          <ColorRail title="Beauty Picks" className="rail-beauty" to="/products?cat=Beauty"
            labels={['Foundation', 'Concealer', 'Kajal', 'Eye Shadow', 'Lipstick', 'Serum']}
            items={products.filter((p) => p.category === 'Beauty').concat(products.filter((p) => p.category === 'Fashion')).slice(0, 8)} />

          <ColorRail title="Appliances for your home" className="rail-appliances" to="/category/appliances"
            labels={['Air Fryer', 'Mixer Grinder', 'Cookware', 'Office Chair', 'Bedsheet', 'Kitchen']}
            items={products.filter((p) => p.category === 'Home & Kitchen').slice(0, 8)} />
          <div className="mint-tiles" aria-label="Appliance categories">
            {[['Air Fryers', 'air fryer'], ['Mixer Grinders', 'mixer'], ['Cookware Sets', 'cookware'],
              ['Office Chairs', 'chair'], ['Bedsheets', 'bedsheet'], ['Hair Dryers', 'hair dryer'],
              ['All Appliances', ''], ['Home & Kitchen', '']].map(([t, q]) => (
              <Link key={t} to={q ? `/products?q=${encodeURIComponent(q)}` : '/category/appliances'}
                className="mint-tile"><Icon name="bolt" size={18} /><span>{t}</span></Link>
            ))}
          </div>
          <ColorRail title="Exchange offers" className="rail-exchange" to="/deals"
            items={deals.slice(0, 8)} />

          {/* Recently viewed stores */}
          <section className="section">
            <SectionHead title="Recently Viewed Stores" sub="Stores you browsed on ShopKart" to="/categories" />
            <ScrollRail className="rail-stores">
              {stores.map((s) => (
                <Link key={s.name} to={s.to} className="store-tile" aria-label={`Visit the ${s.name} store`}>
                  <span className="store-tile-img">{s.cover && <ProductImg p={s.cover} loading="lazy" />}</span>
                  <span className="store-tile-name"><Icon name="store" size={14} /> {s.name}</span>
                  <small>{s.sub}</small>
                </Link>
              ))}
            </ScrollRail>
          </section>

          <RatingsReviews items={reviewItems} />

          <CouponCards />

          {/* Shop by category tiles */}
          <section className="section home-cats" aria-label="Shop by category">
            <SectionHead title="Shop by Category" sub="Find exactly what you need" to="/categories" />
            <div className="home-cats-row">
              <Link to="/products" className="home-cat">
                <span className="home-cat-img home-cat-icon"><Icon name="grid" size={26} /></span>
                <span className="home-cat-label">All Products</span>
                <span className="home-cat-count">{products.length} products</span>
              </Link>
              {categoriesList.map((c) => {
                const cover = products.find((p) => p.category === c.name);
                const src = categoryImages[c.name] || cover?.image;
                const count = products.filter((p) => p.category === c.name).length;
                return (
                  <Link key={c.id} to={`/products?cat=${encodeURIComponent(c.name)}`} className="home-cat">
                    <span className="home-cat-img">
                      {src
                        ? <img src={src} alt="" loading="lazy" onError={imgFallback(cover?.image)} />
                        : <Icon name="grid" size={26} />}
                    </span>
                    <span className="home-cat-label">{c.name}</span>
                    <span className="home-cat-count">{count} {count === 1 ? 'product' : 'products'}</span>
                  </Link>
                );
              })}
              <Link to="/play" className="home-cat">
                <span className="home-cat-img home-cat-icon home-cat-deals"><Icon name="play" size={26} /></span>
                <span className="home-cat-label">ShopKart Play</span>
                <span className="home-cat-count">Live deal shows</span>
              </Link>
            </div>
          </section>

          <Link to="/deals" className="great-prices">
            <span><b>Great prices, greater savings</b><small>Bank offers, exchange bonus and Value Deals on top brands</small></span>
            <span className="great-prices-cta">Shop now <Icon name="chevronRight" size={15} /></span>
          </Link>
          <div className="trust-strip" aria-label="Why shop on ShopKart">
            {[
              ['truck', 'Free Delivery', 'On all orders above ₹499'],
              ['refresh', 'Easy 7-Day Returns', 'No-questions-asked returns'],
              ['shield', 'Secure Payments', 'UPI, cards, netbanking & COD'],
              ['checkCircle', '100% Genuine Products', 'From brand-authorised sellers'],
            ].map(([icon, title, sub]) => (
              <div className="trust-item" key={title}>
                <span className="trust-icon"><Icon name={icon} size={21} /></span>
                <span className="trust-text"><b>{title}</b><small>{sub}</small></span>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
