import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { claimedPct, deliveryDateShort, discountPct, emiPerMonth, formatINR, matchesQuery } from '../data/catalog.js';

export const Assured = () => <span className="assured" title="Quality checked, fast delivery, easy returns">✔ ShopKart Assured</span>;

export function Stars({ rating, size = 14 }) {
  return (
    <span className="stars" style={{ fontSize: size }} aria-label={`${rating} stars`}>
      {[1, 2, 3, 4, 5].map((i) => <span key={i} className={i <= Math.round(rating) ? 'star on' : 'star'}>★</span>)}
    </span>
  );
}

// Product photo with graceful fallback: if a remote photo fails to load,
// swap in the bundled local SVG (never a broken-image icon).
export function imgFallback(id) {
  return (e) => {
    const el = e.currentTarget;
    if (el.dataset.fbk) return;
    el.dataset.fbk = '1';
    el.src = id != null && /^\d+$/.test(String(id)) ? `/products/p${id}.svg` : '/products/p1.svg';
  };
}
export function ProductImg({ p, src, id, alt = '', className, style, loading }) {
  const pid = id ?? p?.id;
  return <img src={src || p?.image || '/products/p1.svg'} alt={alt || p?.name || ''} className={className}
    style={style} loading={loading} onError={imgFallback(pid)} />;
}

export function Price({ p, big }) {
  return (
    <div className={big ? 'price big' : 'price'}>
      <span className="price-now">{formatINR(p.price)}</span>
      {p.mrp > p.price && <span className="price-mrp">{formatINR(p.mrp)}</span>}
      {discountPct(p) > 0 && <span className="price-off">{discountPct(p)}% off</span>}
    </div>
  );
}

export function ProductCard({ p, showClaimed = false }) {
  const { addToCart, toggleWishlist, inWishlist } = useStore();
  const navigate = useNavigate();
  const wished = inWishlist(p.id);
  const claimed = claimedPct(p);
  const claimedRef = useRef(null);
  const [claimedInView, setClaimedInView] = useState(false);
  useEffect(() => {
    if (!showClaimed || !claimedRef.current) return undefined;
    const el = claimedRef.current;
    if (typeof IntersectionObserver === 'undefined') { setClaimedInView(true); return undefined; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setClaimedInView(true); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [showClaimed]);
  return (
    <article className="card">
      <button className={`heart ${wished ? 'active' : ''}`} onClick={() => toggleWishlist(p.id)} aria-label="Toggle wishlist">{wished ? '❤️' : '🤍'}</button>
      {p.badge && <span className="badge-best">{p.badge}</span>}
      {discountPct(p) >= 50 && <span className="badge-off">{discountPct(p)}% OFF</span>}
      <div className="card-img-wrap">
        <Link to={`/product/${p.id}`} className="card-img"><ProductImg p={p} loading="lazy" /></Link>
        <div className="quick-actions">
          <Link to={`/product/${p.id}`} className="quick-btn">👁 Quick View</Link>
          <button type="button" className="quick-btn" disabled={p.stock <= 0}
            onClick={() => { addToCart(p.id, 1, true); navigate('/checkout'); }}>⚡ Buy Now</button>
        </div>
      </div>
      <div className="card-body">
        <div className="card-brand">{p.brand}</div>
        <Link to={`/product/${p.id}`} className="card-name">{p.name}</Link>
        <div className="card-rating"><span className="rating-pill">{Number(p.rating).toFixed(1)} ★</span>
          <span className="muted">({Number(p.ratingCount).toLocaleString('en-IN')})</span>
          {p.assured && <Assured />}</div>
        <Price p={p} />
        <div className="card-meta">
          {p.price >= 499 ? <span className="green">FREE delivery</span> : <span>Delivery ₹49</span>}
          <span> by {deliveryDateShort()}</span>
        </div>
        {p.price >= 3000 && <div className="card-meta muted">EMI from {formatINR(emiPerMonth(p.price))}/month</div>}
        <div className={p.stock <= 0 ? 'stock out' : p.stock < 30 ? 'stock low' : 'stock'}>{p.stock <= 0 ? 'Out of stock' : p.stock < 30 ? `Only ${p.stock} left!` : 'In stock'}</div>
        {showClaimed && (
          <div className="claimed" ref={claimedRef}>
            <div className="claimed-bar"><i style={{ width: claimedInView ? `${claimed}%` : '0%' }} /></div>
            <span>{claimed}% claimed — hurry!</span></div>
        )}
        <button className="btn btn-cart" disabled={p.stock <= 0} onClick={() => addToCart(p.id)}>🛒 Add to Cart</button>
      </div>
    </article>
  );
}

export function SkeletonGrid({ n = 8 }) {
  return <div className="grid">{Array.from({ length: n }).map((_, i) => (
    <div key={i} className="card skeleton"><div className="sk-img" /><div className="sk-line" /><div className="sk-line short" /><div className="sk-line" /></div>
  ))}</div>;
}

export function Header() {
  const { cartCount, wishlist, user, logout, online, products, categoriesList, location, setLocation, myOrders } = useStore();
  const [q, setQ] = useState('');
  const [searchCat, setSearchCat] = useState('');
  const [showSug, setShowSug] = useState(false);
  const [menu, setMenu] = useState(false);
  const [locOpen, setLocOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const [pin, setPin] = useState(location?.pincode || '');
  const [city, setCity] = useState(location?.city || '');
  const navigate = useNavigate();
  const boxRef = useRef(null);
  const activeOrders = myOrders.filter((o) => !['DELIVERED', 'CANCELLED'].includes(o.status)).length;

  const suggestions = useMemo(() => {
    const t = q.trim().toLowerCase();
    const pool = searchCat ? products.filter((p) => p.category === searchCat) : products;
    if (t.length < 2) return [...pool].sort((a, b) => b.ratingCount - a.ratingCount).slice(0, 5);
    return pool.filter((p) => matchesQuery(p, t)).slice(0, 6);
  }, [q, products, searchCat]);

  useEffect(() => {
    const close = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) { setShowSug(false); setMenu(false); setLocOpen(false); } };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const search = (e) => {
    e.preventDefault(); setShowSug(false);
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (searchCat) params.set('cat', searchCat);
    navigate(`/products${params.toString() ? `?${params}` : ''}`);
  };
  const saveLocation = () => {
    if (/^\d{6}$/.test(pin)) { setLocation({ city: city.trim() || 'India', pincode: pin }); setLocOpen(false); }
  };

  return (
    <header className={`header ${scrolled ? 'scrolled' : ''}`}>
      <div className="header-inner" ref={boxRef}>
        <Link to="/" className="logo">🛍️ Shop<span>Kart</span><small>Explore Plus ✨</small></Link>
        <div className="deliver-to">
          <button className="nav-btn deliver-btn" onClick={() => setLocOpen((v) => !v)}>
            <small>Deliver to {user ? user.name.split(' ')[0] : 'you'}</small>
            <b>📍 {location?.city || 'India'} {location?.pincode || ''} ▾</b>
          </button>
          {locOpen && (
            <div className="dropdown loc-pop">
              <b>Choose delivery location</b>
              <label className="field">City<input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Bengaluru" /></label>
              <label className="field">Pincode (6 digits)
                <input value={pin} maxLength={6} inputMode="numeric" placeholder="560001"
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} /></label>
              <button className="btn btn-yellow full" onClick={saveLocation} disabled={!/^\d{6}$/.test(pin)}>Deliver here</button>
            </div>
          )}
        </div>
        <form className="search" onSubmit={search}>
          <select className="search-cat" value={searchCat} aria-label="Search category"
            onChange={(e) => setSearchCat(e.target.value)}>
            <option value="">All</option>
            {categoriesList.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
          <input value={q} onChange={(e) => { setQ(e.target.value); setShowSug(true); }} onFocus={() => setShowSug(true)}
            placeholder="Search for products, brands and more" aria-label="Search products" />
          <button type="submit" aria-label="Search">🔍</button>
          {showSug && suggestions.length > 0 && (
            <div className="suggestions">
              {q.trim().length < 2 && <div className="sug-head">🔥 Trending on ShopKart</div>}
              {suggestions.map((p) => (
                <button type="button" key={p.id} onClick={() => { setShowSug(false); navigate(`/product/${p.id}`); }}>
                  <ProductImg p={p} /><span>{p.name}<small>{p.brand} · {p.category} · {formatINR(p.price)} · {Number(p.rating).toFixed(1)} ★</small></span>
                </button>
              ))}
              {q.trim() && <button type="button" className="sug-all" onClick={search}>See all results for “{q}” →</button>}
            </div>
          )}
        </form>
        <nav className="header-nav">
          <span className="status" title={online ? 'Connected to backend API — live data' : 'Backend unreachable — bundled catalog, local cart/orders (offline demo)'}>
            <i className={online === null ? 'dot checking' : online ? 'dot on' : 'dot off'} />
            <span className="status-text">{online === null ? 'Connecting…' : online ? 'Online · live backend' : 'Offline demo mode'}</span>
          </span>
          {user ? (
            <div className="account">
              <button className="nav-btn account-btn" onClick={() => setMenu((m) => !m)}>
                <small>Hello, {user.name.split(' ')[0]}</small><b>Account &amp; Lists ▾</b></button>
              {menu && (
                <div className="dropdown">
                  <Link to="/profile" onClick={() => setMenu(false)}>My Profile</Link>
                  <Link to="/orders" onClick={() => setMenu(false)}>My Orders{activeOrders ? ` (${activeOrders} active)` : ''}</Link>
                  <Link to="/wishlist" onClick={() => setMenu(false)}>My Wishlist ({wishlist.length})</Link>
                  {user.role === 'ADMIN' && <Link to="/admin" onClick={() => setMenu(false)}>Admin Dashboard</Link>}
                  <button onClick={() => { setMenu(false); logout(); navigate('/'); }}>Logout</button>
                </div>
              )}
            </div>
          ) : (
            <Link className="nav-btn account-btn" to="/login"><small>Hello, sign in</small><b>Account &amp; Lists ▾</b></Link>
          )}
          <Link className="nav-btn hide-sm" to="/orders">📦 Orders{activeOrders > 0 && <em className="count">{activeOrders}</em>}</Link>
          <Link className="nav-btn" to="/wishlist">❤️ <span className="hide-sm">Wishlist</span>{wishlist.length > 0 && <em className="count">{wishlist.length}</em>}</Link>
          <Link className="nav-btn" to="/cart">🛒 <span className="hide-sm">Cart</span>{cartCount > 0 && <em key={cartCount} className="count badge-bounce">{cartCount}</em>}</Link>
        </nav>
      </div>
      <div className="cat-strip">
        <NavLink to="/products">☰ All Products</NavLink>
        {categoriesList.map((c) => <NavLink key={c.id} to={`/products?cat=${encodeURIComponent(c.name)}`}>{c.name}</NavLink>)}
        <NavLink to="/products?sort=rating">⭐ Top Rated</NavLink>
        <NavLink to="/products?sort=discount">🏷️ Biggest Discounts</NavLink>
        <NavLink to="/orders" className="hide-sm">📍 Track Order</NavLink>
      </div>
    </header>
  );
}

export function Footer() {
  const { categoriesList, online } = useStore();
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div><h4>About ShopKart</h4><Link to="/products">Shop all products</Link><Link to="/orders">Track your order</Link><Link to="/wishlist">Your wishlist</Link><Link to="/profile">Your account</Link></div>
        <div><h4>Categories</h4>{categoriesList.map((c) => <Link key={c.id} to={`/products?cat=${encodeURIComponent(c.name)}`}>{c.name}</Link>)}</div>
        <div><h4>Help</h4><span>Payments: UPI · Card · COD</span><span>Easy 7-day returns</span><span>Free delivery above ₹499</span><span>Coupons: FIRST10 · FESTIVE20 · FREESHIP</span></div>
        <div><h4>Demo Accounts</h4><span>Customer: customer@shopkart.in</span><span>Password: customer123</span><span>Admin: admin@shopkart.in</span><span>Password: admin123</span></div>
        <div><h4>ShopKart</h4><p>Online Shopping &amp; E-Commerce Platform — Wipro TalentNext Capstone. Browse → Cart → Order → Pay → Track delivery.</p></div>
      </div>
      <div className="footer-bottom">© 2026 ShopKart · Made for the Wipro TalentNext full-stack capstone · Prices in INR (₹)
        {' · '}<span className="footer-status">
          <i className={online === null ? 'dot checking' : online ? 'dot on' : 'dot off'} />
          {online === null ? 'Connecting to backend…' : online ? 'Online — connected to backend API (live data)' : 'Offline demo mode — backend unreachable, showing bundled catalog'}
        </span></div>
    </footer>
  );
}

export function Toasts() {
  const { toasts } = useStore();
  return <div className="toasts">{toasts.map((t) => <div key={t.id} className={`toast ${t.type}`}>{t.msg}</div>)}</div>;
}

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  if (!show) return null;
  return (
    <button type="button" className="back-to-top" aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>↑<small>Top</small></button>
  );
}
