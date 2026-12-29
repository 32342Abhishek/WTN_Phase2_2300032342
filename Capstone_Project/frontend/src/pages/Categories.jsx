import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { Icon, ProductImg } from '../components/ui.jsx';
import { categoryImages, discountPct, formatINR } from '../data/catalog.js';

// Categories hub: left rail of departments, right content with popular
// stores, launches, recently viewed stores and ShopKart services.
const RAIL = [
  { key: 'For You', label: 'For You', icon: 'sparkles' },
  { key: 'Fashion', label: 'Fashion', icon: 'shirt' },
  { key: 'Electronics', label: 'Electronics', icon: 'smartphone' },
  { key: 'Home & Kitchen', label: 'Home & Kitchen', icon: 'home' },
  { key: 'Beauty', label: 'Beauty', icon: 'gift' },
  { key: 'Sports', label: 'Sports', icon: 'activity' },
  { key: 'Books', label: 'Books', icon: 'book' },
  { key: 'Daily Essentials', label: 'Daily Essentials', icon: 'cart' },
  { key: 'Top Rated', label: 'Top Rated', icon: 'star' },
  { key: 'Deals', label: 'Deals', icon: 'percent' },
];

const catLink = (key) => {
  if (key === 'For You' || key === 'Daily Essentials') return '/products';
  if (key === 'Top Rated') return '/products?sort=rating';
  if (key === 'Deals') return '/products?sort=discount';
  return `/products?cat=${encodeURIComponent(key)}`;
};

export default function Categories() {
  const { products, recent, wishlist, productById, user } = useStore();
  const [active, setActive] = useState('For You');

  const inCat = useMemo(() => {
    if (active === 'Top Rated') return [...products].sort((a, b) => b.rating - a.rating);
    if (active === 'Deals') return [...products].sort((a, b) => discountPct(b) - discountPct(a));
    if (active === 'Daily Essentials') {
      return products.filter((p) => ['Home & Kitchen', 'Beauty', 'Books'].includes(p.category) && p.price <= 1500)
        .sort((a, b) => a.price - b.price);
    }
    if (active === 'For You') return [...products].sort((a, b) => b.ratingCount - a.ratingCount);
    return products.filter((p) => p.category === active);
  }, [active, products]);

  const popularStores = useMemo(() => {
    const byBrand = new Map();
    inCat.forEach((p) => {
      const cur = byBrand.get(p.brand);
      if (!cur) byBrand.set(p.brand, { name: p.brand, count: 1, off: discountPct(p), cover: p, popularity: p.ratingCount });
      else {
        cur.count += 1;
        cur.off = Math.max(cur.off, discountPct(p));
        cur.popularity += p.ratingCount;
        if (p.ratingCount > cur.cover.ratingCount) cur.cover = p;
      }
    });
    const stores = [...byBrand.values()].sort((a, b) => b.popularity - a.popularity);
    if (stores.length >= 4) return stores.slice(0, 8);
    // Top up with other popular stores so the grid never looks empty.
    const extra = new Map();
    products.forEach((p) => {
      if (!byBrand.has(p.brand) && !extra.has(p.brand)) {
        extra.set(p.brand, { name: p.brand, count: 1, off: discountPct(p), cover: p, popularity: p.ratingCount });
      }
    });
    return [...stores, ...[...extra.values()].sort((a, b) => b.popularity - a.popularity)].slice(0, 8);
  }, [inCat, products]);

  const launches = useMemo(
    () => [...inCat].sort((a, b) => discountPct(b) - discountPct(a)).slice(0, 4), [inCat]);

  const recentStores = useMemo(() => {
    const seen = new Map();
    [...recent, ...wishlist].map(productById).filter(Boolean).forEach((p) => {
      if (p.brand && !seen.has(p.brand)) {
        seen.set(p.brand, { name: p.brand, sub: `${p.category} store`, cover: p });
      }
    });
    if (seen.size < 4) {
      popularStores.forEach((s) => {
        if (!seen.has(s.name)) seen.set(s.name, { name: s.name, sub: s.off > 0 ? `Up to ${s.off}% off` : 'Official store', cover: s.cover });
      });
    }
    return [...seen.values()].slice(0, 6);
  }, [recent, wishlist, productById, popularStores]);

  const heroCover = inCat[0];
  const heroImg = categoryImages[active] || heroCover?.image;

  return (
    <main className="page cat-page">
      <div className="cat-layout">
        <aside className="cat-rail" aria-label="Categories">
          {RAIL.map((r) => (
            <button key={r.key} type="button" onClick={() => setActive(r.key)}
              className={`cat-rail-item${active === r.key ? ' on' : ''}`}
              aria-pressed={active === r.key}>
              <span className="cat-rail-icon"><Icon name={r.icon} size={20} /></span>
              <span className="cat-rail-label">{r.label}</span>
            </button>
          ))}
        </aside>

        <div className="cat-content">
          <section className="cat-hero">
            {heroImg && (
              <img src={heroImg} alt="" className="cat-hero-img"
                onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            )}
            <div className="cat-hero-text">
              <span className="cat-hero-tag">{active === 'For You' ? 'Made for you' : active}</span>
              <h1>{active === 'For You'
                ? (user ? `${user.name.split(' ')[0]}, start with these` : 'Start with these picks')
                : active === 'Daily Essentials' ? 'Daily Essentials, everyday prices'
                : active === 'Top Rated' ? 'Loved by customers'
                : active === 'Deals' ? 'Biggest deals today'
                : `Best of ${active}`}</h1>
              <p>{inCat.length} {inCat.length === 1 ? 'product' : 'products'} · Free delivery above {formatINR(499)}</p>
              <Link className="btn btn-primary" to={catLink(active)}>Shop {active === 'For You' ? 'all products' : active}</Link>
            </div>
          </section>

          <section className="section">
            <div className="section-head">
              <h2>Popular Stores<span className="sub">Official brand stores on ShopKart</span></h2>
              <Link className="btn btn-viewall" to={catLink(active)}>View All</Link>
            </div>
            <div className="cat-store-grid">
              {popularStores.map((s) => (
                <Link key={s.name} to={`/products?brand=${encodeURIComponent(s.name)}`} className="cat-store-tile"
                  aria-label={`Shop the ${s.name} store`}>
                  <span className="cat-store-img"><ProductImg p={s.cover} loading="lazy" /></span>
                  <span className="cat-store-name">{s.name}</span>
                  <small>{s.off > 0 ? `Up to ${s.off}% off` : 'Shop now'}</small>
                </Link>
              ))}
            </div>
          </section>

          <section className="section">
            <div className="section-head">
              <h2>New &amp; Upcoming Launches<span className="sub">Fresh arrivals with launch offers</span></h2>
              <Link className="btn btn-viewall" to="/products?sort=discount">View All</Link>
            </div>
            <div className="cat-launch-grid">
              {launches.map((p) => (
                <Link key={p.id} to={`/product/${p.id}`} className="cat-launch-tile" title={p.name}>
                  <span className="sale-live-badge">SALE IS LIVE</span>
                  <span className="cat-launch-img"><ProductImg p={p} loading="lazy" /></span>
                  <span className="cat-launch-name">{p.name}</span>
                  <span className="cat-launch-price">
                    {formatINR(p.price)}
                    {p.mrp > p.price && <s>{formatINR(p.mrp)}</s>}
                    {discountPct(p) > 0 && <em>{discountPct(p)}% off</em>}
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <section className="section">
            <div className="section-head">
              <h2>Recently Viewed Stores<span className="sub">Pick up where you left off</span></h2>
            </div>
            <div className="cat-store-grid">
              {recentStores.map((s) => (
                <Link key={s.name} to={`/products?brand=${encodeURIComponent(s.name)}`} className="cat-store-tile"
                  aria-label={`Visit the ${s.name} store`}>
                  <span className="cat-store-img"><ProductImg p={s.cover} loading="lazy" /></span>
                  <span className="cat-store-name"><Icon name="store" size={14} /> {s.name}</span>
                  <small>{s.sub}</small>
                </Link>
              ))}
            </div>
          </section>

          <section className="section">
            <div className="section-head">
              <h2>Have you tried?<span className="sub">More ways ShopKart helps every day</span></h2>
            </div>
            <div className="cat-service-grid">
              {[
                ['receipt', 'Bill Payments', 'Recharge & utility bills', '/services/value'],
                ['clock', 'Pay Later', 'Shop now, pay next month', '/services/loans'],
                ['wallet', 'ShopKart Wallet', 'Balance, refunds & offers', '/account/payments'],
                ['card', 'EMI Store', 'No-cost EMI on big buys', '/services/loans'],
              ].map(([icon, title, sub, to]) => (
                <Link key={title} to={to} className="cat-service-tile">
                  <span className="cat-service-icon"><Icon name={icon} size={22} /></span>
                  <b>{title}</b>
                  <small>{sub}</small>
                </Link>
              ))}
            </div>
          </section>

          <section className="section">
            <div className="section-head">
              <h2>More on ShopKart<span className="sub">Coupons, orders and selling</span></h2>
            </div>
            <div className="cat-service-grid">
              {[
                ['tag', 'Coupons', 'FIRST10, FESTIVE20 & more', '/services/value'],
                ['box', 'Track Order', 'Live delivery updates', '/orders'],
                ['heart', 'Wishlist', 'Your saved favourites', '/wishlist'],
                ['store', user?.role === 'ADMIN' ? 'Admin Dashboard' : 'Sell on ShopKart',
                  user?.role === 'ADMIN' ? 'Manage the store' : 'Open your seller account',
                  user?.role === 'ADMIN' ? '/admin' : '/register'],
              ].map(([icon, title, sub, to]) => (
                <Link key={title} to={to} className="cat-service-tile">
                  <span className="cat-service-icon amber"><Icon name={icon} size={22} /></span>
                  <b>{title}</b>
                  <small>{sub}</small>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
