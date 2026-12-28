import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { discountPct, formatINR } from '../data/catalog.js';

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

export function ProductCard({ p }) {
  const { addToCart, toggleWishlist, inWishlist } = useStore();
  const wished = inWishlist(p.id);
  return (
    <article className="card">
      <button className={`heart ${wished ? 'active' : ''}`} onClick={() => toggleWishlist(p.id)} aria-label="Toggle wishlist">{wished ? '❤️' : '🤍'}</button>
      {p.badge && <span className="badge-best">{p.badge}</span>}
      <Link to={`/product/${p.id}`} className="card-img"><ProductImg p={p} loading="lazy" /></Link>
      <div className="card-body">
        <div className="card-brand">{p.brand}</div>
        <Link to={`/product/${p.id}`} className="card-name">{p.name}</Link>
        <div className="card-rating"><span className="rating-pill">{Number(p.rating).toFixed(1)} ★</span><span className="muted">({Number(p.ratingCount).toLocaleString('en-IN')})</span></div>
        <Price p={p} />
        <div className={p.stock <= 0 ? 'stock out' : p.stock < 30 ? 'stock low' : 'stock'}>{p.stock <= 0 ? 'Out of stock' : p.stock < 30 ? `Only ${p.stock} left!` : 'In stock'}</div>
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
  const { cartCount, wishlist, user, logout, online, products, categoriesList } = useStore();
  const [q, setQ] = useState('');
  const [showSug, setShowSug] = useState(false);
  const [menu, setMenu] = useState(false);
  const navigate = useNavigate();
  const boxRef = useRef(null);

  const suggestions = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (t.length < 2) return [];
    return products.filter((p) => `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(t)).slice(0, 6);
  }, [q, products]);

  useEffect(() => {
    const close = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) { setShowSug(false); setMenu(false); } };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const search = (e) => { e.preventDefault(); setShowSug(false); navigate(`/products?q=${encodeURIComponent(q.trim())}`); };

  return (
    <header className="header">
      <div className="header-inner" ref={boxRef}>
        <Link to="/" className="logo">🛍️ Shop<span>Kart</span><small>Explore Plus ✨</small></Link>
        <form className="search" onSubmit={search}>
          <input value={q} onChange={(e) => { setQ(e.target.value); setShowSug(true); }} onFocus={() => setShowSug(true)}
            placeholder="Search for products, brands and more" aria-label="Search products" />
          <button type="submit" aria-label="Search">🔍</button>
          {showSug && suggestions.length > 0 && (
            <div className="suggestions">
              {suggestions.map((p) => (
                <button type="button" key={p.id} onClick={() => { setShowSug(false); navigate(`/product/${p.id}`); }}>
                  <ProductImg p={p} /><span>{p.name}<small>{p.category} · {formatINR(p.price)}</small></span>
                </button>
              ))}
              <button type="button" className="sug-all" onClick={search}>See all results for “{q}” →</button>
            </div>
          )}
        </form>
        <nav className="header-nav">
          <span className="status" title={online ? 'Connected to backend API' : 'Backend unreachable — bundled catalog, local cart/orders'}>
            <i className={online === null ? 'dot checking' : online ? 'dot on' : 'dot off'} />
            {online === null ? 'Connecting…' : online ? 'Online' : 'Offline demo mode'}
          </span>
          {user ? (
            <div className="account">
              <button className="nav-btn" onClick={() => setMenu((m) => !m)}>👤 {user.name.split(' ')[0]} ▾</button>
              {menu && (
                <div className="dropdown">
                  <Link to="/profile" onClick={() => setMenu(false)}>My Profile</Link>
                  <Link to="/orders" onClick={() => setMenu(false)}>My Orders</Link>
                  <Link to="/wishlist" onClick={() => setMenu(false)}>My Wishlist</Link>
                  {user.role === 'ADMIN' && <Link to="/admin" onClick={() => setMenu(false)}>Admin Dashboard</Link>}
                  <button onClick={() => { setMenu(false); logout(); navigate('/'); }}>Logout</button>
                </div>
              )}
            </div>
          ) : <Link className="btn btn-login" to="/login">Login</Link>}
          <Link className="nav-btn hide-sm" to="/orders">📦 Orders</Link>
          <Link className="nav-btn" to="/wishlist">❤️ <span className="hide-sm">Wishlist</span>{wishlist.length > 0 && <em className="count">{wishlist.length}</em>}</Link>
          <Link className="nav-btn" to="/cart">🛒 <span className="hide-sm">Cart</span>{cartCount > 0 && <em className="count">{cartCount}</em>}</Link>
        </nav>
      </div>
      <div className="cat-strip">
        <NavLink to="/products">All Products</NavLink>
        {categoriesList.map((c) => <NavLink key={c.id} to={`/products?cat=${encodeURIComponent(c.name)}`}>{c.name}</NavLink>)}
        <NavLink to="/products?sort=rating">⭐ Top Rated</NavLink>
        <NavLink to="/products?sort=discount">🏷️ Biggest Discounts</NavLink>
      </div>
    </header>
  );
}

export function Footer() {
  const { categoriesList } = useStore();
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div><h4>About ShopKart</h4><Link to="/products">Shop all products</Link><Link to="/orders">Track your order</Link><Link to="/wishlist">Your wishlist</Link><Link to="/profile">Your account</Link></div>
        <div><h4>Categories</h4>{categoriesList.map((c) => <Link key={c.id} to={`/products?cat=${encodeURIComponent(c.name)}`}>{c.name}</Link>)}</div>
        <div><h4>Help</h4><span>Payments: UPI · Card · COD</span><span>Easy 7-day returns</span><span>Free delivery above ₹499</span><span>Coupons: FIRST10 · FESTIVE20 · FREESHIP</span></div>
        <div><h4>Demo Accounts</h4><span>Customer: customer@shopkart.in</span><span>Password: customer123</span><span>Admin: admin@shopkart.in</span><span>Password: admin123</span></div>
        <div><h4>ShopKart</h4><p>Online Shopping &amp; E-Commerce Platform — Wipro TalentNext Capstone. Browse → Cart → Order → Pay → Track delivery.</p></div>
      </div>
      <div className="footer-bottom">© 2026 ShopKart · Made for the Wipro TalentNext full-stack capstone · Prices in INR (₹)</div>
    </footer>
  );
}

export function Toasts() {
  const { toasts } = useStore();
  return <div className="toasts">{toasts.map((t) => <div key={t.id} className={`toast ${t.type}`}>{t.msg}</div>)}</div>;
}
