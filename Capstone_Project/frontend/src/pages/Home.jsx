import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { Icon, imgFallback, ProductCard, ProductImg, ProductTile, ScrollRail, SkeletonGrid } from '../components/ui.jsx';
import { categoryImages, coupons, discountPct, formatINR, heroImages } from '../data/catalog.js';

const SLIDE_MS = 4500;
const slides = [
  { tag: 'Big Saving Days', title: 'Up to 80% Off', sub: 'boAt, Sony, JBL and more top electronics brands', price: 'True wireless earbuds from ₹1,299', cta: 'Shop Electronics', to: '/products?cat=Electronics', cat: 'Electronics' },
  { tag: 'New Launch', title: 'Apple iPhone 15', sub: 'A16 Bionic chip, 48MP camera, Dynamic Island', price: 'From ₹65,999 · No-Cost EMI available', cta: 'Buy Now', to: '/product/1', cat: 'Electronics' },
  { tag: 'Fashion Sale', title: 'Styles From ₹599', sub: "Nike, Levi's, Bewakoof and AND — trending this season", price: 'Extra savings with FIRST10', cta: 'Shop Fashion', to: '/products?cat=Fashion', cat: 'Fashion' },
  { tag: 'Home Makeover', title: 'Up to 58% Off', sub: 'Prestige, Pigeon and Philips for your kitchen', price: 'Cookware and appliances from ₹999', cta: 'Shop Home & Kitchen', to: '/products?cat=Home%20%26%20Kitchen', cat: 'Home & Kitchen' },
];
const slideBg = (i) => (i % 2 === 0 ? heroImages[i / 2] || heroImages[0] : categoryImages[slides[i].cat] || heroImages[1]);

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

function Rail({ title, sub, items, to }) {
  if (!items.length) return null;
  return (
    <section className="section">
      <SectionHead title={title} sub={sub} to={to} />
      <ScrollRail>{items.map((p) => <ProductTile key={p.id} p={p} />)}</ScrollRail>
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

export default function Home() {
  const { products, loadingProducts, recent, productById, user, categoriesList } = useStore();
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const countdown = useCountdown();

  useEffect(() => {
    if (paused) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setInterval(() => setSlide((s) => (s + 1) % slides.length), SLIDE_MS);
    return () => clearInterval(t);
  }, [paused]);

  const deals = useMemo(() => [...products].sort((a, b) => discountPct(b) - discountPct(a)).slice(0, 10), [products]);
  const electronics = useMemo(() => products.filter((p) => p.category === 'Electronics'), [products]);
  const fashion = useMemo(() => products.filter((p) => p.category === 'Fashion'), [products]);
  const homeKitchen = useMemo(() => products.filter((p) => p.category === 'Home & Kitchen'), [products]);
  const topRated = useMemo(() => [...products].sort((a, b) => b.rating - a.rating).slice(0, 10), [products]);
  const recentItems = useMemo(() => recent.map(productById).filter(Boolean).slice(0, 10), [recent, productById]);
  const brands = useMemo(() => {
    const counts = {};
    const maxOff = {};
    products.forEach((p) => {
      if (!p.brand) return;
      counts[p.brand] = (counts[p.brand] || 0) + 1;
      maxOff[p.brand] = Math.max(maxOff[p.brand] || 0, discountPct(p));
    });
    return Object.keys(counts)
      .sort((a, b) => (brandOrder.indexOf(a) === -1 ? 99 : brandOrder.indexOf(a))
        - (brandOrder.indexOf(b) === -1 ? 99 : brandOrder.indexOf(b)) || a.localeCompare(b))
      .map((name) => ({ name, count: counts[name], off: maxOff[name] }));
  }, [products]);

  return (
    <main className="page">
      <section className="hero"
        onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
        aria-roledescription="carousel" aria-label="Featured offers">
        {slides.map((sl, i) => (
          <img key={sl.tag} className={`hero-bg ${i === slide ? 'active' : ''}`}
            alt="" aria-hidden="true" src={slideBg(i)}
            onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        ))}
        <div className="hero-shade" aria-hidden="true" />
        <button type="button" className="hero-arrow left" aria-label="Previous offer"
          onClick={() => setSlide((slide - 1 + slides.length) % slides.length)}>
          <Icon name="chevronLeft" size={22} />
        </button>
        <div className="hero-text" key={slide}>
          <span className="hero-tag">{slides[slide].tag}</span>
          <h1>{slides[slide].title}</h1>
          <p>{slides[slide].sub}</p>
          <div className="hero-price">{slides[slide].price}</div>
          <div className="hero-actions">
            <Link className="btn btn-primary" to={slides[slide].to}>{slides[slide].cta}</Link>
          </div>
        </div>
        <button type="button" className="hero-arrow right" aria-label="Next offer"
          onClick={() => setSlide((slide + 1) % slides.length)}>
          <Icon name="chevronRight" size={22} />
        </button>
        <div className="hero-dots" role="tablist" aria-label="Offer slides">
          {slides.map((sl, i) => (
            <button key={sl.tag} type="button" role="tab" aria-selected={i === slide}
              className={i === slide ? 'on' : ''} onClick={() => setSlide(i)}
              aria-label={`Slide ${i + 1}: ${sl.tag}`} />
          ))}
        </div>
      </section>

      <section className="section home-cats" aria-label="Shop by category">
        <SectionHead title="Shop by Category" sub="Find exactly what you need" to="/products" />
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
          <Link to="/products?sort=discount" className="home-cat">
            <span className="home-cat-img home-cat-icon home-cat-deals"><Icon name="percent" size={26} /></span>
            <span className="home-cat-label">Deals</span>
            <span className="home-cat-count">Biggest discounts</span>
          </Link>
          <Link to="/products?sort=rating" className="home-cat">
            <span className="home-cat-img home-cat-icon home-cat-rated"><Icon name="star" size={26} /></span>
            <span className="home-cat-label">Top Rated</span>
            <span className="home-cat-count">Customer favourites</span>
          </Link>
        </div>
      </section>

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
      <div className="offer-strip">
        <span><Icon name="tag" size={16} /><b>FIRST10</b> 10% off up to ₹500 on your first order</span>
        <span><Icon name="bank" size={16} />10% instant discount on HDFC Bank cards*</span>
        <span><Icon name="percent" size={16} /><b>FESTIVE20</b> 20% off up to ₹2,000</span>
      </div>

      {loadingProducts ? (
        <section className="section"><SectionHead title="Loading products…" /><SkeletonGrid /></section>
      ) : (
        <>
          <section className="section">
            <SectionHead title="Deals of the Day" sub="Best discounts, refreshed daily" to="/products?sort=discount">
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

          <Rail title="Best of Electronics" sub="Phones, TVs, audio and more" items={electronics} to="/products?cat=Electronics" />

          <div className="promo-row">
            {[['Beauty', 'Beauty Bonanza', 'From ₹499', 'Minimalist, Lakmé & Philips', '/products?cat=Beauty'],
              ['Sports', 'Sports Store', 'Up to 61% off', 'Boldfit, Kore & SG gear', '/products?cat=Sports'],
              ['Books', 'Bestselling Books', 'From ₹399', 'Atomic Habits & more', '/products?cat=Books']].map(([cat, title, price, sub, to]) => {
              const cover = products.find((x) => x.category === cat);
              return (
                <Link key={cat} to={to} className="promo">
                  <span className="promo-text"><b>{title}</b><span>{price}</span><small>{sub}</small></span>
                  {cover && <ProductImg p={cover} className="promo-photo" />}
                </Link>
              );
            })}
          </div>

          <Rail title="Fashion Picks" sub="Shoes, tees, dresses and more" items={fashion} to="/products?cat=Fashion" />

          <Link to="/products?cat=Electronics" className="offer-banner">
            <span className="banner-icon"><Icon name="card" size={24} /></span>
            <span className="banner-text">
              <b>No-Cost EMI Fest</b>
              <small>iPhone 15, Sony BRAVIA &amp; HP Pavilion from {formatINR(4583)}/month*</small>
              <small className="bank-names">HDFC Bank · SBI Card · ICICI Bank · Axis Bank</small>
            </span>
            <span className="banner-cta">Shop Now</span>
          </Link>

          <Rail title="Home & Kitchen Essentials" sub="Cookware, appliances and decor" items={homeKitchen} to="/products?cat=Home%20%26%20Kitchen" />

          <section className="section">
            <SectionHead title="Shop by Brand" to="/products" />
            <ScrollRail className="rail-brands">
              {brands.map((b) => (
                <Link key={b.name} to={`/products?brand=${encodeURIComponent(b.name)}`} className="brand-card"
                  aria-label={`Shop ${b.name} products`}>
                  <span className="brand-wordmark" style={brandStyles[b.name] || {}}>{b.name}</span>
                  <small>{b.off > 0 ? `Up to ${b.off}% off` : 'Shop now'} · {b.count} {b.count === 1 ? 'product' : 'products'}</small>
                </Link>
              ))}
            </ScrollRail>
          </section>

          <section className="section bank-offers">
            <SectionHead title="Bank Offers & EMI" sub="Extra savings at checkout" to="/products?sort=discount" />
            <div className="bank-offers-row">
              {[
                ['bank', 'HDFC Bank Cards', '10% instant discount up to ₹1,500*', '/products?sort=discount'],
                ['card', 'No-Cost EMI', 'Easy monthly instalments on electronics*', '/products?cat=Electronics'],
                ['percent', 'Exchange & Upgrade', 'Extra up to 15% off with exchange*', '/products?sort=discount'],
                ['cash', 'Cash on Delivery', 'Pay at your doorstep, UPI and cards accepted', '/products'],
              ].map(([icon, title, sub, to]) => (
                <Link key={title} to={to} className="bank-offer-card">
                  <span className="bank-offer-icon"><Icon name={icon} size={22} /></span>
                  <span className="bank-offer-text"><b>{title}</b><small>{sub}</small></span>
                  <Icon name="chevronRight" size={17} className="bank-offer-arrow" />
                </Link>
              ))}
            </div>
          </section>

          {recentItems.length > 0 && (
            <Rail title={user ? `Recently viewed by ${user.name.split(' ')[0]}` : 'Recently viewed'}
              items={recentItems} to="/products" />
          )}

          <CouponCards />

          <Rail title="Top Rated by Customers" sub="Highest rated products on ShopKart" items={topRated} to="/products?sort=rating" />
        </>
      )}
    </main>
  );
}
