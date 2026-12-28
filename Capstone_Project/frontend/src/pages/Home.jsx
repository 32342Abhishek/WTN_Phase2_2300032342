import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { ProductCard, ProductImg, SkeletonGrid } from '../components/ui.jsx';
import { categoryImages, coupons, discountPct, formatINR, heroImages } from '../data/catalog.js';

const SLIDE_MS = 4500;
const slides = [
  { tag: '⚡ Big Saving Days', title: 'Big Saving Days are LIVE!', sub: 'Up to 71% off boAt, Sony, JBL & more', cta: 'Shop Electronics', to: '/products?cat=Electronics', cls: 'slide-1', cat: 'Electronics' },
  { tag: '👗 Fashion Fiesta', title: 'Nike, Levi’s & Bewakoof from ₹899', sub: 'Trending styles starting at just ₹599', cta: 'Shop Fashion', to: '/products?cat=Fashion', cls: 'slide-2', cat: 'Fashion' },
  { tag: '🏠 Home Makeover', title: 'Home Makeover Sale', sub: 'Prestige, Pigeon & Philips up to 58% off', cta: 'Shop Home & Kitchen', to: '/products?cat=Home%20%26%20Kitchen', cls: 'slide-3', cat: 'Home & Kitchen' },
  { tag: '📚 Readers’ Favourites', title: 'Books Bestsellers', sub: 'Atomic Habits & The Psychology of Money', cta: 'Shop Books', to: '/products?cat=Books', cls: 'slide-4', cat: 'Books' },
];
const slideBg = (i) => (i % 2 === 0 ? heroImages[i / 2] || heroImages[0] : categoryImages[slides[i].cat] || heroImages[1]);

const tickerItems = [
  '🏷️ FIRST10 — 10% off up to ₹500', '🎉 FESTIVE20 — 20% off up to ₹2,000',
  '🚚 FREESHIP — free delivery, no minimum', '🏦 10% instant discount on HDFC Bank cards*',
  '💳 No-Cost EMI from ₹499/month*', '📱 iPhone 15 at ₹65,999', '🎧 boAt Airdopes 141 at ₹1,299',
  '↩️ Easy 7-day returns', '🔒 Secure UPI / Card / COD',
];

// Styled TEXT wordmarks only (no brand logos / trade dress copied).
const brandStyles = {
  Apple: { fontFamily: 'Georgia, serif', letterSpacing: '.5px' },
  HP: { fontStyle: 'italic', color: '#0096d6' },
  boAt: { color: '#e31e24', letterSpacing: '-.5px' },
  Sony: { letterSpacing: '3px', fontFamily: 'Georgia, serif' },
  Noise: { letterSpacing: '2px', textTransform: 'uppercase' },
  Nike: { fontStyle: 'italic', letterSpacing: '1px' },
  "Levi's": { color: '#c41230', fontFamily: 'Georgia, serif' },
  Philips: { color: '#0b5ed7', letterSpacing: '1px' },
  JBL: { color: '#ff6600', letterSpacing: '3px' },
  Prestige: { color: '#b71c1c', fontFamily: 'Georgia, serif' },
  Lakmé: { fontFamily: 'Georgia, serif', letterSpacing: '2px' },
  Bewakoof: { color: '#fdd835', WebkitTextStroke: '1px #9e8c00' },
  Minimalist: { letterSpacing: '2px', fontWeight: 500 },
  Penguin: { fontFamily: 'Georgia, serif', color: '#ff7a00' },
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

function Rail({ title, icon, items, to }) {
  if (!items.length) return null;
  return (
    <section className="section reveal">
      <div className="section-head"><h2>{icon} {title}</h2><Link className="btn btn-small" to={to}>View All →</Link></div>
      <div className="rail">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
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
    toast(`Coupon ${code} copied — paste it in your cart 🏷️`);
    setTimeout(() => setCopied((c) => (c === code ? '' : c)), 2200);
  };
  return (
    <section className="section reveal">
      <div className="section-head"><h2>🎟️ Coupons &amp; Offers for You</h2>
        <Link className="btn btn-small" to="/cart">Go to Cart →</Link></div>
      <div className="coupon-cards">
        {Object.entries(coupons).map(([code, c]) => (
          <div key={code} className="coupon-card">
            <div className="coupon-code">{code}</div>
            <p>{c.label}</p>
            <button type="button" className={`btn btn-small ${copied === code ? 'btn-copied' : 'btn-yellow'}`}
              onClick={() => copy(code)}>{copied === code ? '✔ Copied!' : '📋 Copy Code'}</button>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const { products, loadingProducts, addDemoTrio, categoriesList, recent, productById, user } = useStore();
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const countdown = useCountdown();
  const navigate = useNavigate();
  const pageRef = useRef(null);

  // Auto-advance (paused on hover/focus, off for prefers-reduced-motion).
  useEffect(() => {
    if (paused) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setInterval(() => setSlide((s) => (s + 1) % slides.length), SLIDE_MS);
    return () => clearInterval(t);
  }, [paused]);

  // Reveal-on-scroll for home sections.
  useEffect(() => {
    const els = pageRef.current?.querySelectorAll('.reveal:not(.in)') || [];
    if (typeof IntersectionObserver === 'undefined') { els.forEach((el) => el.classList.add('in')); return undefined; }
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.08 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [loadingProducts, products.length]);

  const deals = useMemo(() => [...products].sort((a, b) => discountPct(b) - discountPct(a)).slice(0, 8), [products]);
  const electronics = useMemo(() => products.filter((p) => p.category === 'Electronics').slice(0, 8), [products]);
  const fashion = useMemo(() => products.filter((p) => p.category === 'Fashion').slice(0, 8), [products]);
  const topRated = useMemo(() => [...products].sort((a, b) => b.rating - a.rating).slice(0, 8), [products]);
  const recentItems = useMemo(() => recent.map(productById).filter(Boolean).slice(0, 8), [recent, productById]);
  // Shop by Brand: brands actually in the catalog, hero brands first.
  const brands = useMemo(() => {
    const counts = {};
    products.forEach((p) => { if (p.brand) counts[p.brand] = (counts[p.brand] || 0) + 1; });
    const maxOff = {};
    products.forEach((p) => { maxOff[p.brand] = Math.max(maxOff[p.brand] || 0, discountPct(p)); });
    return Object.keys(counts)
      .sort((a, b) => (brandOrder.indexOf(a) === -1 ? 99 : brandOrder.indexOf(a))
        - (brandOrder.indexOf(b) === -1 ? 99 : brandOrder.indexOf(b)) || a.localeCompare(b))
      .map((name) => ({ name, count: counts[name], off: maxOff[name] }));
  }, [products]);

  const heroProduct = products.find((x) => x.category === slides[slide].cat);

  return (
    <main className="page" ref={pageRef}>
      <div className="offer-ticker" aria-label="Current offers">
        <div className="ticker-track">
          {[...tickerItems, ...tickerItems].map((t, i) => <span key={i}>{t}</span>)}
        </div>
      </div>

      <section className={`hero ${slides[slide].cls} ${paused ? 'paused' : ''}`}
        onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
        {slides.map((sl, i) => (
          <img key={sl.cls} className={`hero-bg ${i === slide ? 'active kenburns' : ''}`}
            alt="" aria-hidden="true" src={slideBg(i)}
            onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        ))}
        <div className="hero-shade" aria-hidden="true" />
        <button className="hero-arrow left" onClick={() => setSlide((slide - 1 + slides.length) % slides.length)} aria-label="Previous">‹</button>
        <div className="hero-text" key={slide}>
          <span className="hero-tag slide-in d1">{slides[slide].tag}</span>
          <h1 className="slide-in d2">{slides[slide].title}</h1>
          <p className="slide-in d3">{slides[slide].sub}</p>
          <div className="hero-actions slide-in d4">
            <Link className="btn btn-yellow" to={slides[slide].to}>{slides[slide].cta}</Link>
            <button className="btn btn-ghost-light" onClick={() => { addDemoTrio(); navigate('/cart'); }}>▶ Demo: Buy 3 products</button>
          </div>
          <small className="slide-in d4">Case study: a customer buys 3 products, pays, and tracks delivery stages.</small>
        </div>
        {heroProduct && (
          <Link to={`/product/${heroProduct.id}`} className="hero-photo" key={`ph-${slide}`} aria-label={heroProduct.name}>
            <ProductImg p={heroProduct} />
            <span>{heroProduct.name}<b>{formatINR(heroProduct.price)} · {discountPct(heroProduct)}% off</b></span>
          </Link>
        )}
        <button className="hero-arrow right" onClick={() => setSlide((slide + 1) % slides.length)} aria-label="Next">›</button>
        <div className="hero-progress" role="tablist" aria-label="Hero slides">
          {slides.map((sl, i) => (
            <button key={sl.cls} type="button" role="tab" aria-selected={i === slide}
              className={`hero-bar ${i === slide ? 'on' : ''} ${i < slide ? 'done' : ''}`}
              onClick={() => setSlide(i)} aria-label={`Slide ${i + 1}: ${sl.title}`}>
              {i === slide && <i key={`${slide}-${paused}`} style={{ animationDuration: `${SLIDE_MS}ms` }} />}
            </button>
          ))}
        </div>
      </section>

      <section className="cat-tiles">
        {categoriesList.map((c) => {
          const inCat = products.filter((p) => p.category === c.name);
          const cover = inCat[0];
          return (
            <Link key={c.id} to={`/products?cat=${encodeURIComponent(c.name)}`} className="cat-tile cat-circle">
              {(categoryImages[c.name] || cover) && (
                <span className="cat-circle-img">
                  <img src={categoryImages[c.name] || cover.image} alt={c.name} loading="lazy"
                    onError={(e) => { if (cover) e.currentTarget.src = cover.image; }} />
                </span>)}
              <span className="cat-tile-label"><b>{c.name}</b>
              <small>{inCat.length ? `From ₹${Math.min(...inCat.map((p) => p.price)).toLocaleString('en-IN')}` : 'Shop now'}</small></span>
            </Link>
          );
        })}
      </section>

      <section className="section brand-strip reveal">
        <div className="section-head"><h2>🏬 Shop by Brand</h2>
          <Link className="btn btn-small" to="/products">All Products →</Link></div>
        <div className="brand-rail">
          {brands.map((b) => (
            <Link key={b.name} to={`/products?brand=${encodeURIComponent(b.name)}`} className="brand-card"
              aria-label={`Shop ${b.name} products`}>
              <span className="brand-wordmark" style={brandStyles[b.name] || {}}>{b.name}</span>
              <small>{b.off > 0 ? `Up to ${b.off}% off` : 'Shop now'} · {b.count} {b.count === 1 ? 'product' : 'products'}</small>
            </Link>
          ))}
        </div>
      </section>

      <div className="bank-strip">
        <span>🏦 <b>Bank Offers:</b></span>
        <span>10% instant discount on HDFC Bank cards*</span>
        <span>5% cashback on ShopKart Axis card*</span>
        <span>No-Cost EMI from ₹499/month*</span>
        <small>*Demo offers for the capstone storefront</small>
      </div>
      <div className="features">
        <span>🚚 Free delivery above ₹499</span><span>🔒 Secure UPI / Card / COD</span><span>↩️ Easy 7-day returns</span><span>🏷️ Coupons FIRST10 · FESTIVE20</span><span>📍 Live delivery tracking</span>
      </div>

      {loadingProducts ? <section className="section"><h2>Loading products…</h2><SkeletonGrid /></section> : (
        <>
          <section className="section deals reveal">
            <div className="section-head">
              <h2>⚡ Deals of the Day</h2>
              <span className="countdown">Ends in
                <span className="count-boxes" aria-label={`Ends in ${countdown.join(':')}`}>
                  {countdown.map((n, i) => (
                    <React.Fragment key={i}>
                      {i > 0 && <em>:</em>}
                      <b key={`${i}-${n}`} className="count-flip">{n}</b>
                    </React.Fragment>
                  ))}
                </span>
              </span>
              <Link className="btn btn-small" to="/products?sort=discount">View All →</Link>
            </div>
            <div className="rail">{deals.map((p) => <ProductCard key={p.id} p={p} showClaimed />)}</div>
          </section>

          <CouponCards />

          <div className="promo-row">
            {[['Beauty', 'promo-a', 'Beauty Bonanza', 'Minimalist & Lakmé from ₹499', '/products?cat=Beauty'],
              ['Sports', 'promo-b', 'Sports Store', 'Boldfit, Kore & SG gear', '/products?cat=Sports'],
              ['Electronics', 'promo-c', 'boAt & JBL Audio', 'Earbuds & speakers up to 71% off', '/products?brand=boAt']].map(([cat, cls, title, sub, to]) => {
              const cover = products.find((x) => x.category === cat);
              return (
                <Link key={cls} to={to} className={`promo ${cls}`}>
                  {cover && <ProductImg p={cover} className="promo-photo" />}
                  <span className="promo-text"><b>{title}</b><span>{sub}</span></span>
                </Link>
              );
            })}
          </div>

          {recentItems.length > 0 && (
            <Rail title={user ? `Recently viewed by ${user.name.split(' ')[0]}` : 'Recently viewed'} icon="👀"
              items={recentItems} to="/products" />
          )}
          <Rail title="Best of Electronics" icon="📱" items={electronics} to="/products?cat=Electronics" />

          <Link to="/products?cat=Electronics" className="offer-banner banner-emi reveal">
            <span><b>💳 No-Cost EMI Fest</b><small>iPhone 15, Sony BRAVIA &amp; HP Pavilion from {formatINR(4583)}/month*</small></span>
            <span className="banner-cta">Shop Now →</span>
          </Link>

          <Rail title="Fashion Trends" icon="👕" items={fashion} to="/products?cat=Fashion" />

          <Link to="/products?sort=discount" className="offer-banner banner-exchange reveal">
            <span><b>🔄 Exchange &amp; Upgrade</b><small>Extra up to 15% off when you exchange an old product* · Bank offers inside</small></span>
            <span className="banner-cta">See Offers →</span>
          </Link>

          <Rail title="Top Rated by Customers" icon="⭐" items={topRated} to="/products?sort=rating" />
        </>
      )}
    </main>
  );
}
