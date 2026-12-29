import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { catalogById, categoryImages, claimedPct, deliveryDateShort, discountPct, formatINR, matchesQuery } from '../data/catalog.js';

/* ------------------------------------------------------------------ */
/* Inline SVG icon set (stroke style, currentColor). No emoji icons.  */
/* ------------------------------------------------------------------ */
const PATHS = {
  cart: <><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" /></>,
  heart: <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />,
  search: <><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></>,
  user: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
  users: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>,
  star: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />,
  truck: <><rect x="1" y="3" width="15" height="13" /><path d="M16 8h4l3 3v5h-7V8z" /><circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" /></>,
  shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><polyline points="9 11.5 11 13.5 15 9.5" /></>,
  location: <><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></>,
  tag: <><path d="M20.59 13.41L11 3H4v7l9.59 9.59a2 2 0 0 0 2.82 0l4.18-4.18a2 2 0 0 0 0-2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" /></>,
  box: <><path d="M21 8l-9-5-9 5v8l9 5 9-5V8z" /><path d="M3 8l9 5 9-5" /><path d="M12 13v8" /></>,
  chevronDown: <polyline points="6 9 12 15 18 9" />,
  chevronLeft: <polyline points="15 18 9 12 15 6" />,
  chevronRight: <polyline points="9 18 15 12 9 6" />,
  chevronUp: <polyline points="18 15 12 9 6 15" />,
  menu: <><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></>,
  x: <><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>,
  check: <polyline points="20 6 9 17 4 12" />,
  checkCircle: <><circle cx="12" cy="12" r="10" /><polyline points="8.5 12.5 11 15 15.5 9.5" /></>,
  phone: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.08 4.18 2 2 0 0 1 4.06 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />,
  mail: <><rect x="2" y="4" width="20" height="16" rx="2" /><polyline points="22 6 12 13 2 6" /></>,
  lock: <><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>,
  eye: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>,
  trash: <><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /></>,
  plus: <><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></>,
  minus: <line x1="5" y1="12" x2="19" y2="12" />,
  home: <><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></>,
  bolt: <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />,
  rotate: <><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" /></>,
  refresh: <><polyline points="1 4 1 10 7 10" /><polyline points="23 20 23 14 17 14" /><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15" /></>,
  play: <polygon points="6 3 20 12 6 21 6 3" />,
  pause: <><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></>,
  copy: <><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>,
  card: <><rect x="1" y="4" width="22" height="16" rx="2" /><line x1="1" y1="10" x2="23" y2="10" /></>,
  cash: <><rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /><path d="M6 12h.01M18 12h.01" /></>,
  clock: <><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>,
  alert: <><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></>,
  thumbsUp: <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />,
  filter: <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />,
  sliders: <><line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" /><line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" /><line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" /><line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" /></>,
  bank: <><path d="M3 21h18" /><path d="M5 21v-9M9.5 21v-9M14.5 21v-9M19 21v-9" /><path d="M2 12l10-7 10 7H2z" /></>,
  percent: <><line x1="19" y1="5" x2="5" y2="19" /><circle cx="6.5" cy="6.5" r="2.5" /><circle cx="17.5" cy="17.5" r="2.5" /></>,
  chart: <><line x1="6" y1="20" x2="6" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="18" y1="20" x2="18" y2="14" /></>,
  layers: <><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></>,
  list: <><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></>,
  info: <><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></>,
  store: <><path d="M3 9l1.5-5h15L21 9" /><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" /><path d="M5 12v9h14v-9" /><path d="M9.5 21v-5h5v5" /></>,
};

export function Icon({ name, size = 18, filled = false, className = '', strokeWidth = 2 }) {
  return (
    <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {PATHS[name] || PATHS.info}
    </svg>
  );
}


/* ------------------------------------------------------------------ */
/* ShopKart's own logo: an original shopping-bag mark with an "S"     */
/* drawn inside it, amber handle, on a deep pine rounded square.      */
/* ------------------------------------------------------------------ */
export function LogoMark({ size = 42 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false" className="logo-mark">
      <rect width="48" height="48" rx="13" fill="#073f35" />
      <circle cx="45" cy="45" r="14" fill="#f2a007" opacity="0.92" />
      <path d="M19 18v-2.5a5 5 0 0 1 10 0V18" fill="none" stroke="#f2a007" strokeWidth="3" strokeLinecap="round" />
      <path d="M13.5 18h21l-1.7 15.6a3.4 3.4 0 0 1-3.4 3H18.6a3.4 3.4 0 0 1-3.4-3z" fill="#fff" />
      <path d="M27.4 24.6c-.9-1.2-2.4-1.9-3.9-1.9-2.1 0-3.6 1.1-3.6 2.8 0 3.9 7.7 2 7.7 5 0 1.8-1.6 3-3.9 3-1.8 0-3.4-.8-4.3-2.2"
        fill="none" stroke="#0a5c4b" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ light = false, markSize = 42 }) {
  return (
    <span className={`logo-lockup${light ? ' logo-light' : ''}`}>
      <LogoMark size={markSize} />
      <span className="logo-word">Shop<span>Kart</span><small>Shop smart, live better</small></span>
    </span>
  );
}

export const Assured = ({ compact = false }) => (
  <span className="assured" title="ShopKart Assured — quality checked, fast delivery, easy returns">
    <Icon name="check" size={11} strokeWidth={3.2} />{compact ? <em>Assured</em> : <>ShopKart <em>Assured</em></>}
  </span>
);

export function Stars({ rating, size = 14 }) {
  return (
    <span className="stars" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Icon key={i} name="star" size={size} filled={i <= Math.round(rating)}
          className={i <= Math.round(rating) ? 'star on' : 'star'} strokeWidth={1.4} />
      ))}
    </span>
  );
}

export function RatingPill({ rating }) {
  return (
    <span className="rating-pill">{Number(rating).toFixed(1)}<Icon name="star" size={11} filled strokeWidth={1} /></span>
  );
}

// Product photo with graceful fallback: on any load error show a clean
// neutral ShopKart placeholder (bag mark, no product name, no cartoon).
// If a different real photo is supplied as `retrySrc` (e.g. the main product
// photo behind a 360 detail view), that is tried once before the placeholder.
export const PLACEHOLDER_IMG = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">' +
  '<rect width="600" height="600" fill="#eef5f1"/>' +
  '<circle cx="520" cy="70" r="150" fill="#f2a007" opacity="0.14"/>' +
  '<circle cx="60" cy="545" r="120" fill="#0a5c4b" opacity="0.10"/>' +
  '<g transform="translate(228,168) scale(3)">' +
  '<rect width="48" height="48" rx="13" fill="#073f35"/>' +
  '<circle cx="45" cy="45" r="14" fill="#f2a007" opacity="0.92"/>' +
  '<path d="M19 18v-2.5a5 5 0 0 1 10 0V18" fill="none" stroke="#f2a007" stroke-width="3" stroke-linecap="round"/>' +
  '<path d="M13.5 18h21l-1.7 15.6a3.4 3.4 0 0 1-3.4 3H18.6a3.4 3.4 0 0 1-3.4-3z" fill="#ffffff"/>' +
  '<path d="M27.4 24.6c-.9-1.2-2.4-1.9-3.9-1.9-2.1 0-3.6 1.1-3.6 2.8 0 3.9 7.7 2 7.7 5 0 1.8-1.6 3-3.9 3-1.8 0-3.4-.8-4.3-2.2" fill="none" stroke="#0a5c4b" stroke-width="2.5" stroke-linecap="round"/>' +
  '</g>' +
  '<text x="300" y="392" font-family="Arial, sans-serif" font-size="34" font-weight="bold" fill="#073f35" text-anchor="middle">ShopKart</text>' +
  '<text x="300" y="428" font-family="Arial, sans-serif" font-size="21" fill="#7d9c8e" text-anchor="middle">Image coming soon</text></svg>');
const LEGACY_CARTOON = /\/products\/p\d+\.svg($|\?)/;
export const isUsableImage = (src) => Boolean(src) && !LEGACY_CARTOON.test(String(src));
export function imgFallback(retrySrc) {
  return (e) => {
    const el = e.currentTarget;
    if (el.dataset.fbk) return;
    if (isUsableImage(retrySrc) && !el.dataset.retried && el.getAttribute('src') !== retrySrc) {
      el.dataset.retried = '1';
      el.src = retrySrc;
      return;
    }
    el.dataset.fbk = '1';
    el.src = PLACEHOLDER_IMG;
  };
}
export function ProductImg({ p, src, id, alt = '', className, style, loading }) {
  // Old cart/order rows may carry a legacy cartoon URL: recover the real
  // catalog photo for that product id before giving up to the placeholder.
  const catalogPhoto = catalogById[String(id ?? p?.id)]?.image;
  const chosen = isUsableImage(src) ? src
    : isUsableImage(p?.image) ? p.image
    : isUsableImage(catalogPhoto) ? catalogPhoto : PLACEHOLDER_IMG;
  return <img src={chosen} alt={alt || p?.name || ''} className={className}
    style={style} loading={loading} onError={imgFallback(catalogPhoto)} />;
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
  const { toggleWishlist, inWishlist } = useStore();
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
      <button type="button" className={`heart ${wished ? 'active' : ''}`} onClick={() => toggleWishlist(p.id)}
        aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}>
        <Icon name="heart" size={18} filled={wished} />
      </button>
      {p.badge && <span className="badge-best">{p.badge}</span>}
      <div className="card-img-wrap">
        <Link to={`/product/${p.id}`} className="card-img"><ProductImg p={p} loading="lazy" /></Link>
      </div>
      <div className="card-body">
        <div className="card-brand">{p.brand}</div>
        <Link to={`/product/${p.id}`} className="card-name" title={p.name}>{p.name}</Link>
        <div className="card-rating">
          <RatingPill rating={p.rating} />
          <span className="muted">({Number(p.ratingCount).toLocaleString('en-IN')})</span>
          {p.assured && <Assured compact />}
        </div>
        <Price p={p} />
        <div className="card-meta">
          {p.price >= 499
            ? <span className="green">Free delivery</span>
            : <span>Delivery {formatINR(49)}</span>}
          <span className="muted"> by {deliveryDateShort()}</span>
        </div>
        {p.stock <= 0
          ? <div className="stock out">Out of stock</div>
          : p.stock < 30 && <div className="stock low">Only {p.stock} left</div>}
        {showClaimed && (
          <div className="claimed" ref={claimedRef}>
            <div className="claimed-bar"><i style={{ width: claimedInView ? `${claimed}%` : '0%' }} /></div>
            <span>{claimed}% claimed</span>
          </div>
        )}
      </div>
    </article>
  );
}

// Compact horizontal-rail tile used on Home section cards:
// white image area, one-line name, green price/discount line.
export function ProductTile({ p }) {
  return (
    <Link to={`/product/${p.id}`} className="tile" title={p.name}>
      <span className="tile-img"><ProductImg p={p} loading="lazy" /></span>
      <span className="tile-name">{p.name}</span>
      <span className="tile-price">From {formatINR(p.price)}</span>
      {discountPct(p) > 0 && <span className="tile-off">{discountPct(p)}% off · {p.brand}</span>}
    </Link>
  );
}

// Horizontal rail with hidden scrollbar + circular arrow buttons.
export function ScrollRail({ children, className = '' }) {
  const ref = useRef(null);
  const scroll = (dir) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * Math.max(320, el.clientWidth * 0.8), behavior: 'smooth' });
  };
  return (
    <div className="rail-wrap">
      <button type="button" className="rail-arrow left" aria-label="Scroll left" onClick={() => scroll(-1)}>
        <Icon name="chevronLeft" size={20} />
      </button>
      <div className={`rail ${className}`} ref={ref}>{children}</div>
      <button type="button" className="rail-arrow right" aria-label="Scroll right" onClick={() => scroll(1)}>
        <Icon name="chevronRight" size={20} />
      </button>
    </div>
  );
}

export function SkeletonGrid({ n = 8 }) {
  return <div className="grid">{Array.from({ length: n }).map((_, i) => (
    <div key={i} className="card skeleton"><div className="sk-img" /><div className="sk-line" /><div className="sk-line short" /><div className="sk-line" /></div>
  ))}</div>;
}

export function EmptyState({ icon = 'box', title, children }) {
  return (
    <div className="empty">
      <div className="empty-icon"><Icon name={icon} size={34} strokeWidth={1.4} /></div>
      <h2>{title}</h2>
      {children}
    </div>
  );
}

export function Header() {
  const { cartCount, wishlist, user, logout, online, products, categoriesList, location, setLocation, myOrders } = useStore();
  const [q, setQ] = useState('');
  const [showSug, setShowSug] = useState(false);
  const [menu, setMenu] = useState(false);
  const [locOpen, setLocOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [city, setCity] = useState('');
  const navigate = useNavigate();
  const boxRef = useRef(null);
  const locRef = useRef(null);
  const activeOrders = myOrders.filter((o) => !['DELIVERED', 'CANCELLED'].includes(o.status)).length;
  const hasLocation = Boolean(location?.pincode);

  const suggestions = useMemo(() => {
    const t = q.trim();
    if (t.length < 2) return [...products].sort((a, b) => b.ratingCount - a.ratingCount).slice(0, 5);
    return products.filter((p) => matchesQuery(p, t)).slice(0, 6);
  }, [q, products]);

  useEffect(() => {
    const close = (e) => { const inBox = boxRef.current?.contains(e.target); const inLoc = locRef.current?.contains(e.target); if (!inBox) { setShowSug(false); setMenu(false); } if (!inLoc) setLocOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const search = (e) => {
    e.preventDefault(); setShowSug(false);
    navigate(`/products${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
  };
  const saveLocation = () => {
    if (/^\d{6}$/.test(pin)) { setLocation({ city: city.trim(), pincode: pin }); setLocOpen(false); }
  };

  return (
    <>
      <div className="utility-bar">
          <div className="utility-inner">
            <span className="utility-offer"><Icon name="truck" size={14} /> Free delivery on orders above {formatINR(499)} · Easy 7-day returns</span>
            <div className="utility-links">
              <Link to="/orders"><Icon name="box" size={14} /> Track Order</Link>
              <Link to="/products?sort=discount"><Icon name="percent" size={14} /> Today's Offers</Link>
              <span className="deliver-to" ref={locRef}>
                <button type="button" className="deliver-btn" onClick={() => setLocOpen((v) => !v)}>
                  <Icon name="location" size={14} />
                  <span>{hasLocation
                    ? <>Deliver to <b>{location.city ? `${location.city} ` : ''}{location.pincode}</b></>
                    : <>Deliver to <b>India</b> · Enter pincode</>}
                  </span>
                  <Icon name="chevronDown" size={12} />
                </button>
                {locOpen && (
                  <div className="dropdown loc-pop">
                    <b>Choose delivery location</b>
                    <p className="muted small">Enter a pincode to see delivery dates for your area.</p>
                    <label className="field">City (optional)
                      <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Your city" /></label>
                    <label className="field">Pincode (6 digits)
                      <input value={pin} maxLength={6} inputMode="numeric" placeholder="Enter pincode"
                        onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} /></label>
                    <button type="button" className="btn btn-primary full" onClick={saveLocation} disabled={!/^\d{6}$/.test(pin)}>Deliver here</button>
                  </div>
                )}
              </span>
            </div>
          </div>
        </div>
      <header className="header">
        <div className="header-inner" ref={boxRef}>
          <Link to="/" className="logo" aria-label="ShopKart home">
            <Logo />
          </Link>

          <form className="search" onSubmit={search} role="search">
            <input value={q} onChange={(e) => { setQ(e.target.value); setShowSug(true); }} onFocus={() => setShowSug(true)}
              placeholder="Search for Products, Brands and More" aria-label="Search products" />
            <button type="submit" aria-label="Search"><Icon name="search" size={18} /><span className="hide-md">Search</span></button>
            {showSug && suggestions.length > 0 && (
              <div className="suggestions">
                {q.trim().length < 2 && <div className="sug-head">Trending on ShopKart</div>}
                {suggestions.map((p) => (
                  <button type="button" key={p.id} onClick={() => { setShowSug(false); navigate(`/product/${p.id}`); }}>
                    <Icon name="search" size={15} className="sug-icon" />
                    <ProductImg p={p} />
                    <span>{p.name}<small>{p.brand} · {p.category} · {formatINR(p.price)}</small></span>
                  </button>
                ))}
                {q.trim() && (
                  <button type="button" className="sug-all" onClick={search}>
                    See all results for &ldquo;{q}&rdquo; <Icon name="chevronRight" size={15} />
                  </button>
                )}
              </div>
            )}
          </form>

          <nav className="header-nav">
            {user ? (
              <div className="account">
                <button type="button" className="nav-btn account-btn" onClick={() => setMenu((m) => !m)} aria-expanded={menu}>
                  <Icon name="user" size={19} />
                  <span className="hide-sm">{user.name.split(' ')[0]}</span>
                  <Icon name="chevronDown" size={14} className="hide-sm" />
                </button>
                {menu && (
                  <div className="dropdown">
                    <div className="dropdown-head">
                      <b>{user.name}</b><small>{user.email}</small>
                      <small className="conn-line">
                        <i className={online === null ? 'dot checking' : online ? 'dot on' : 'dot off'} />
                        {online === null ? 'Connecting to server…' : online ? 'Connected to server' : 'Server unreachable'}
                      </small>
                    </div>
                    <Link to="/profile" onClick={() => setMenu(false)}><Icon name="user" size={16} /> My Profile</Link>
                    <Link to="/orders" onClick={() => setMenu(false)}><Icon name="box" size={16} /> My Orders{activeOrders ? ` (${activeOrders} active)` : ''}</Link>
                    <Link to="/wishlist" onClick={() => setMenu(false)}><Icon name="heart" size={16} /> My Wishlist ({wishlist.length})</Link>
                    {user.role === 'ADMIN' && <Link to="/admin" onClick={() => setMenu(false)}><Icon name="chart" size={16} /> Admin Dashboard</Link>}
                    <button type="button" onClick={() => { setMenu(false); logout(); navigate('/'); }}>
                      <Icon name="lock" size={16} /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link className="btn btn-login" to="/login">Login</Link>
            )}
            <Link className="nav-btn hide-md" to={user?.role === 'ADMIN' ? '/admin' : '/register'}>
              <Icon name="store" size={19} /><span>{user?.role === 'ADMIN' ? 'Admin' : 'Become a Seller'}</span>
            </Link>
            <Link className="nav-btn hide-sm" to="/wishlist">
              <Icon name="heart" size={20} /><span>Wishlist</span>
              {wishlist.length > 0 && <em className="count">{wishlist.length}</em>}
            </Link>
            <Link className="nav-btn nav-cart" to="/cart">
              <Icon name="cart" size={20} /><span className="hide-sm">Cart</span>
              {cartCount > 0 && <em className="count">{cartCount}</em>}
            </Link>
          </nav>
        </div>
      </header>

      <div className="cat-strip-wrap">
        <nav className="cat-strip" aria-label="Categories">
          <NavLink to="/products" end className="cat-item">
            <span className="cat-thumb cat-thumb-icon"><Icon name="menu" size={20} /></span>
            <span>All Products</span>
          </NavLink>
          {categoriesList.map((c) => {
            const cover = products.find((p) => p.category === c.name);
            const src = categoryImages[c.name] || cover?.image;
            return (
              <NavLink key={c.id} to={`/products?cat=${encodeURIComponent(c.name)}`} className="cat-item">
                <span className="cat-thumb">
                  {src
                    ? <img src={src} alt="" loading="lazy" onError={imgFallback(cover?.image)} />
                    : <Icon name="grid" size={20} />}
                </span>
                <span>{c.name}</span>
              </NavLink>
            );
          })}
          <NavLink to="/products?sort=rating" className="cat-item">
            <span className="cat-thumb cat-thumb-icon"><Icon name="star" size={19} /></span>
            <span>Top Rated</span>
          </NavLink>
          <NavLink to="/products?sort=discount" className="cat-item">
            <span className="cat-thumb cat-thumb-icon"><Icon name="percent" size={19} /></span>
            <span>Biggest Discounts</span>
          </NavLink>
        </nav>
      </div>
    </>
  );
}

export function Footer() {
  const { categoriesList, online } = useStore();
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <Logo light markSize={46} />
          <p className="footer-tagline">Quality products, honest prices and fast delivery — shopping made simple for every home in India.</p>
          <ul className="footer-trust">
            <li><Icon name="truck" size={16} /> Fast, free delivery above {formatINR(499)}</li>
            <li><Icon name="shield" size={16} /> Secure UPI, card, netbanking, wallet &amp; COD payments</li>
            <li><Icon name="refresh" size={16} /> Easy 7-day returns</li>
          </ul>
          <span className="footer-social" aria-label="ShopKart on social media">
            <b>Facebook</b><b>Instagram</b><b>YouTube</b><b>X</b>
          </span>
        </div>
        <div>
          <h4>About</h4>
          <Link to="/products">Shop all products</Link>
          <Link to="/orders">Track your order</Link>
          <Link to="/wishlist">Your wishlist</Link>
          <Link to="/profile">Your account</Link>
          <Link to="/register">Become a Seller</Link>
        </div>
        <div>
          <h4>Categories</h4>
          {categoriesList.map((c) => <Link key={c.id} to={`/products?cat=${encodeURIComponent(c.name)}`}>{c.name}</Link>)}
        </div>
        <div>
          <h4>Help</h4>
          <span>Payments: UPI, Cards, Netbanking, Wallets, COD</span>
          <span>Easy 7-day returns</span>
          <span>Free delivery above {formatINR(499)}</span>
          <span>Coupons: FIRST10, FESTIVE20, FREESHIP</span>
        </div>
        <div>
          <h4>Consumer Policy</h4>
          <span>Return Policy</span>
          <span>Terms of Use</span>
          <span>Privacy</span>
          <span>Security</span>
          <span>EMI &amp; Exchange Offers*</span>
        </div>
        <div>
          <h4>Contact</h4>
          <p>ShopKart Online Shopping Platform<br />Outer Ring Road, Bengaluru,<br />Karnataka 560103, India</p>
          <p className="footer-note">Prices in INR, inclusive of all taxes.</p>
        </div>
      </div>
      <div className="footer-bar">
        <span className="pay-badges" aria-label="Accepted payments">
          <b>UPI</b><b>VISA</b><b>Mastercard</b><b>RuPay</b><b>Net Banking</b><b>COD</b>
        </span>
        <span>© 2026 ShopKart · Shop smart, live better</span>
        <span className="footer-status" title="Backend connection status">
          <i className={online === null ? 'dot checking' : online ? 'dot on' : 'dot off'} />
          {online === null ? 'Connecting…' : online ? 'Server connected' : 'Server unreachable'}
        </span>
      </div>
    </footer>
  );
}

export function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`}>
          <Icon name={t.type === 'error' ? 'alert' : t.type === 'info' ? 'info' : 'checkCircle'} size={16} />
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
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
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
      <Icon name="chevronUp" size={20} />
    </button>
  );
}

export function BottomNav() {
  const { cartCount } = useStore();
  const { pathname } = useLocation();
  const items = [
    { to: '/', label: 'Home', icon: 'home', active: pathname === '/' },
    { to: '/products', label: 'Shop', icon: 'grid', active: pathname.startsWith('/products') || pathname.startsWith('/product/') },
    { to: '/cart', label: 'Cart', icon: 'cart', active: pathname === '/cart', badge: cartCount },
    { to: '/profile', label: 'Account', icon: 'user', active: ['/profile', '/orders', '/login', '/register'].some((p) => pathname.startsWith(p)) },
  ];
  return (
    <nav className="bottom-nav" aria-label="Primary">
      {items.map((it) => (
        <Link key={it.to} to={it.to} className={it.active ? 'on' : ''}>
          <span className="bottom-nav-icon">
            <Icon name={it.icon} size={21} />
            {it.badge > 0 && <em className="count">{it.badge}</em>}
          </span>
          <span>{it.label}</span>
        </Link>
      ))}
    </nav>
  );
}
