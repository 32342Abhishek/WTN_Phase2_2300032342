import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { ProductCard, ProductImg, SkeletonGrid } from '../components/ui.jsx';
import { discountPct } from '../data/catalog.js';

const slides = [
  { title: 'Big Saving Days are LIVE!', sub: 'Up to 70% off Electronics, Fashion & more', cta: 'Shop Electronics', to: '/products?cat=Electronics', cls: 'slide-1', cat: 'Electronics' },
  { title: 'Fashion Fiesta', sub: 'Trending styles starting at just ₹599', cta: 'Shop Fashion', to: '/products?cat=Fashion', cls: 'slide-2', cat: 'Fashion' },
  { title: 'Home Makeover Sale', sub: 'Cookware, chairs & bedsheets up to 60% off', cta: 'Shop Home & Kitchen', to: '/products?cat=Home%20%26%20Kitchen', cls: 'slide-3', cat: 'Home & Kitchen' },
  { title: 'Books Bestsellers', sub: 'Atomic Habits & more — readers’ favourites', cta: 'Shop Books', to: '/products?cat=Books', cls: 'slide-4', cat: 'Books' },
];

function useCountdown() {
  const [left, setLeft] = useState('');
  useEffect(() => {
    const tick = () => {
      const now = new Date(); const end = new Date(now); end.setHours(24, 0, 0, 0);
      const s = Math.max(0, Math.floor((end - now) / 1000));
      setLeft(`${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`);
    };
    tick(); const t = setInterval(tick, 1000); return () => clearInterval(t);
  }, []);
  return left;
}

function Rail({ title, icon, items, to }) {
  if (!items.length) return null;
  return (
    <section className="section">
      <div className="section-head"><h2>{icon} {title}</h2><Link className="btn btn-small" to={to}>View All →</Link></div>
      <div className="rail">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
    </section>
  );
}

export default function Home() {
  const { products, loadingProducts, addDemoTrio, categoriesList } = useStore();
  const [slide, setSlide] = useState(0);
  const countdown = useCountdown();
  const navigate = useNavigate();

  useEffect(() => { const t = setInterval(() => setSlide((s) => (s + 1) % slides.length), 4500); return () => clearInterval(t); }, []);

  const deals = useMemo(() => [...products].sort((a, b) => discountPct(b) - discountPct(a)).slice(0, 8), [products]);
  const electronics = useMemo(() => products.filter((p) => p.category === 'Electronics').slice(0, 8), [products]);
  const fashion = useMemo(() => products.filter((p) => p.category === 'Fashion').slice(0, 8), [products]);
  const topRated = useMemo(() => [...products].sort((a, b) => b.rating - a.rating).slice(0, 8), [products]);

  return (
    <main className="page">
      <section className={`hero ${slides[slide].cls}`}>
        <button className="hero-arrow left" onClick={() => setSlide((slide - 1 + slides.length) % slides.length)} aria-label="Previous">‹</button>
        <div className="hero-text" key={slide}>
          <h1>{slides[slide].title}</h1><p>{slides[slide].sub}</p>
          <div className="hero-actions">
            <Link className="btn btn-yellow" to={slides[slide].to}>{slides[slide].cta}</Link>
            <button className="btn btn-ghost-light" onClick={() => { addDemoTrio(); navigate('/cart'); }}>▶ Demo: Buy 3 products</button>
          </div>
          <small>Case study: a customer buys 3 products, pays, and tracks delivery stages.</small>
        </div>
        {(() => { const hp = products.find((x) => x.category === slides[slide].cat); return hp ? (
          <Link to={`/product/${hp.id}`} className="hero-photo" key={`ph-${slide}`} aria-label={hp.name}>
            <ProductImg p={hp} /><span>{hp.name}</span>
          </Link>) : null; })()}
        <button className="hero-arrow right" onClick={() => setSlide((slide + 1) % slides.length)} aria-label="Next">›</button>
        <div className="hero-dots">{slides.map((_, i) => <button key={i} className={i === slide ? 'on' : ''} onClick={() => setSlide(i)} aria-label={`Slide ${i + 1}`} />)}</div>
      </section>

      <section className="cat-tiles">
        {categoriesList.map((c) => {
          const inCat = products.filter((p) => p.category === c.name);
          const cover = inCat[0];
          return (
            <Link key={c.id} to={`/products?cat=${encodeURIComponent(c.name)}`} className="cat-tile">
              {cover && <ProductImg p={cover} className="cat-photo" />}
              <span className="cat-tile-label"><b>{c.name}</b>
              <small>{inCat.length ? `From ₹${Math.min(...inCat.map((p) => p.price)).toLocaleString('en-IN')}` : 'Shop now'}</small></span>
            </Link>
          );
        })}
      </section>

      <div className="features">
        <span>🚚 Free delivery above ₹499</span><span>🔒 Secure UPI / Card / COD</span><span>↩️ Easy 7-day returns</span><span>🏷️ Coupons FIRST10 · FESTIVE20</span><span>📍 Live delivery tracking</span>
      </div>

      {loadingProducts ? <section className="section"><h2>Loading products…</h2><SkeletonGrid /></section> : (
        <>
          <section className="section deals">
            <div className="section-head">
              <h2>⚡ Deals of the Day</h2>
              <span className="countdown">Ends in <b>{countdown}</b></span>
              <Link className="btn btn-small" to="/products?sort=discount">View All →</Link>
            </div>
            <div className="rail">{deals.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          </section>

          <div className="promo-row">
            {[['Beauty', 'promo-a', 'Beauty Bonanza', 'Serums & lipsticks from ₹499', '/products?cat=Beauty'],
              ['Sports', 'promo-b', 'Sports Store', 'Yoga, gym & cricket gear', '/products?cat=Sports'],
              ['Electronics', 'promo-c', 'SoundWave Audio', 'Earbuds & speakers up to 60% off', '/products?q=SoundWave']].map(([cat, cls, title, sub, to]) => {
              const cover = products.find((x) => x.category === cat);
              return (
                <Link key={cls} to={to} className={`promo ${cls}`}>
                  {cover && <ProductImg p={cover} className="promo-photo" />}
                  <span className="promo-text"><b>{title}</b><span>{sub}</span></span>
                </Link>
              );
            })}
          </div>

          <Rail title="Best of Electronics" icon="" items={electronics} to="/products?cat=Electronics" />
          <Rail title="Fashion Trends" icon="" items={fashion} to="/products?cat=Fashion" />
          <Rail title="Top Rated by Customers" icon="⭐" items={topRated} to="/products?sort=rating" />
        </>
      )}
    </main>
  );
}
