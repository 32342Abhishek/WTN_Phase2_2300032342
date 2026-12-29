import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { catalogById, claimedPct, deliveryDateShort, discountPct, formatINR, matchesQuery } from '../data/catalog.js';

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
  mic: <><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /><line x1="8" y1="23" x2="16" y2="23" /></>,
  scan: <><path d="M3 7V5a2 2 0 0 1 2-2h2" /><path d="M17 3h2a2 2 0 0 1 2 2v2" /><path d="M21 17v2a2 2 0 0 1-2 2h-2" /><path d="M7 21H5a2 2 0 0 1-2-2v-2" /><line x1="7" y1="12" x2="17" y2="12" /></>,
  plane: <path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />,
  wallet: <><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" /><path d="M3 5v14a2 2 0 0 0 2 2h16v-5" /><path d="M18 12a2 2 0 0 0 0 4h4v-4z" /></>,
  shirt: <path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" />,
  smartphone: <><rect x="5" y="2" width="14" height="20" rx="2" /><line x1="12" y1="18" x2="12.01" y2="18" /></>,
  sparkles: <><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" /><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" /></>,
  activity: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />,
  book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></>,
  gift: <><polyline points="20 12 20 22 4 22 4 12" /><rect x="2" y="7" width="20" height="5" /><line x1="12" y1="22" x2="12" y2="7" /><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" /><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" /></>,
  receipt: <><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1z" /><line x1="8" y1="7" x2="16" y2="7" /><line x1="8" y1="11" x2="16" y2="11" /><line x1="8" y1="15" x2="13" y2="15" /></>,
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
  const [pop, setPop] = useState(false);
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
      <button type="button" className={`heart ${wished ? 'active' : ''} ${pop ? 'pop' : ''}`}
        onAnimationEnd={() => setPop(false)}
        onClick={() => { setPop(true); toggleWishlist(p.id); }}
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
  const { cartCount, wishlist, user, logout, online, products, categoriesList, location, setLocation, myOrders, toast } = useStore();
  const [q, setQ] = useState('');
  const [showSug, setShowSug] = useState(false);
  const [menu, setMenu] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [locOpen, setLocOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [city, setCity] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const scanVideoRef = useRef(null);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const navigate = useNavigate();
  const { pathname, search: locSearch } = useLocation();
  const catParam = new URLSearchParams(locSearch).get('cat');
  const sortParam = new URLSearchParams(locSearch).get('sort');
  const boxRef = useRef(null);
  const locRef = useRef(null);
  const catRef = useRef(null);
  const activeOrders = myOrders.filter((o) => !['DELIVERED', 'CANCELLED'].includes(o.status)).length;
  const hasLocation = Boolean(location?.pincode);
  const isAdmin = user?.role === 'ADMIN';

  const suggestions = useMemo(() => {
    const t = q.trim();
    if (t.length < 2) return [...products].sort((a, b) => b.ratingCount - a.ratingCount).slice(0, 5);
    return products.filter((p) => matchesQuery(p, t)).slice(0, 6);
  }, [q, products]);

  const catCounts = useMemo(() => {
    const counts = {};
    products.forEach((p) => { counts[p.category] = (counts[p.category] || 0) + 1; });
    return counts;
  }, [products]);

  useEffect(() => {
    const close = (e) => {
      if (!boxRef.current?.contains(e.target)) { setShowSug(false); setMenu(false); }
      if (!locRef.current?.contains(e.target)) setLocOpen(false);
      if (!catRef.current?.contains(e.target)) setCatOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { setShowSug(false); setMenu(false); setLocOpen(false); setCatOpen(false); }
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  // Close every popover whenever the route changes.
  useEffect(() => {
    setShowSug(false); setMenu(false); setLocOpen(false); setCatOpen(false); setScanOpen(false);
  }, [pathname, locSearch]);

  const search = (e) => {
    e.preventDefault(); setShowSug(false);
    navigate(`/products${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
  };
  const saveLocation = () => {
    if (/^\d{6}$/.test(pin)) { setLocation({ city: city.trim(), pincode: pin }); setLocOpen(false); toast(`Delivering to ${city.trim() ? `${city.trim()} ` : ''}${pin}`); }
  };
  const toggleLocation = () => {
    if (!locOpen) { setPin(location?.pincode || ''); setCity(location?.city || ''); }
    setLocOpen((v) => !v);
  };

  // Voice search: real Web Speech API where the browser supports it.
  const startVoiceSearch = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast('Voice search not supported in this browser', 'info'); return; }
    try {
      const rec = new SR();
      rec.lang = 'en-IN';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      setListening(true);
      rec.onresult = (e) => {
        const text = e.results?.[0]?.[0]?.transcript?.trim();
        setListening(false);
        if (text) { setQ(text); setShowSug(false); navigate(`/products?q=${encodeURIComponent(text)}`); }
      };
      rec.onerror = () => { setListening(false); toast('Voice search could not hear you. Please try again.', 'error'); };
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
      toast('Voice search not supported in this browser', 'info');
    }
  };

  // Scan search: live camera preview via getUserMedia where available.
  useEffect(() => {
    if (!scanOpen) return undefined;
    let stream = null;
    let cancelled = false;
    if (!navigator.mediaDevices?.getUserMedia) {
      toast('Camera scan is not supported in this browser', 'info');
      setScanOpen(false);
      return undefined;
    }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then((s) => {
        if (cancelled) { s.getTracks().forEach((t) => t.stop()); return; }
        stream = s;
        if (scanVideoRef.current) {
          scanVideoRef.current.srcObject = s;
          scanVideoRef.current.play?.().catch(() => {});
        }
      })
      .catch(() => {
        if (!cancelled) {
          toast('Camera permission was not granted. Allow camera access to scan.', 'error');
          setScanOpen(false);
        }
      });
    return () => { cancelled = true; stream?.getTracks().forEach((t) => t.stop()); };
  }, [scanOpen, toast]);

  const onProducts = pathname === '/products';
  const navLink = (active) => `main-nav-link${active ? ' active' : ''}`;

  return (
    <header className={`header ${scrolled ? 'header-scrolled' : ''}`}>
      <nav className="svc-tabs" aria-label="ShopKart services">
        <div className="svc-tabs-inner">
          <Link to="/" className={`svc-tab svc-tab-home${pathname.startsWith('/services') ? '' : ' on'}`}
            aria-current={pathname.startsWith('/services') ? undefined : 'page'}>
            <LogoMark size={24} /><span>ShopKart</span>
          </Link>
          <Link to="/services/loans" className={`svc-tab${pathname === '/services/loans' ? ' on' : ''}`}>
            <span className="svc-tab-icon"><Icon name="wallet" size={17} /></span>
            <span>Loans<small>EMI &amp; Pay Later</small></span>
          </Link>
          <Link to="/services/travel" className={`svc-tab${pathname === '/services/travel' ? ' on' : ''}`}>
            <span className="svc-tab-icon"><Icon name="plane" size={17} /></span>
            <span>Travel<small>Trips &amp; stays</small></span>
          </Link>
          <Link to="/services/value" className={`svc-tab${pathname === '/services/value' ? ' on' : ''}`}>
            <span className="svc-tab-icon"><Icon name="percent" size={17} /></span>
            <span>Value Deals<small>Coupons &amp; offers</small></span>
          </Link>
        </div>
      </nav>
      <div className="header-inner" ref={boxRef}>
        <Link to="/" className="logo" aria-label="ShopKart home">
          <Logo />
        </Link>

        <form className="search" onSubmit={search} role="search">
          <input value={q} onChange={(e) => { setQ(e.target.value); setShowSug(true); }} onFocus={() => setShowSug(true)}
            placeholder="Search for Products, Brands and More" aria-label="Search products" />
          <button type="button" className={`search-icon-btn${listening ? ' listening' : ''}`}
            onClick={startVoiceSearch} aria-label="Search by voice" title="Search by voice">
            <Icon name="mic" size={18} />
          </button>
          <button type="button" className="search-icon-btn" onClick={() => setScanOpen(true)}
            aria-label="Scan a product barcode" title="Scan barcode">
            <Icon name="scan" size={18} />
          </button>
          <button type="submit" className="search-submit" aria-label="Search"><Icon name="search" size={18} /><span className="hide-md">Search</span></button>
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

        <nav className="header-nav" aria-label="Account, wishlist and cart">
          {user ? (
            <div className="account">
              <button type="button" className="nav-btn account-btn" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-haspopup="true">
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
                  <Link to="/account" onClick={() => setMenu(false)}><Icon name="user" size={16} /> My Account</Link>
                  <Link to="/account/orders" onClick={() => setMenu(false)}><Icon name="box" size={16} /> My Orders{activeOrders ? ` (${activeOrders} active)` : ''}</Link>
                  <Link to="/account/wishlist" onClick={() => setMenu(false)}><Icon name="heart" size={16} /> My Wishlist ({wishlist.length})</Link>
                  {isAdmin && <Link to="/admin" onClick={() => setMenu(false)}><Icon name="chart" size={16} /> Admin Dashboard</Link>}
                  <button type="button" onClick={() => { setMenu(false); logout(); navigate('/'); }}>
                    <Icon name="lock" size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link className="btn btn-login" to="/login"><Icon name="user" size={17} /> Login</Link>
          )}
          <Link className="nav-btn hide-sm" to="/wishlist">
            <Icon name="heart" size={20} /><span>Wishlist</span>
            {wishlist.length > 0 && <em key={wishlist.length} className="count badge-bounce">{wishlist.length}</em>}
          </Link>
          <Link className="nav-btn nav-cart" to="/cart">
            <Icon name="cart" size={20} /><span className="hide-sm">Cart</span>
            {cartCount > 0 && <em key={cartCount} className="count badge-bounce">{cartCount}</em>}
          </Link>
        </nav>
      </div>

      <div className="loc-bar">
        <div className="loc-bar-inner">
          <span className="loc-wrap" ref={locRef}>
            <button type="button" className="loc-btn" onClick={toggleLocation} aria-expanded={locOpen} aria-haspopup="true">
              <Icon name="location" size={16} />
              <span><b>HOME</b> · {hasLocation
                ? <>{location.city ? `${location.city} ` : ''}{location.pincode}</>
                : 'Enter pincode'}</span>
              <Icon name="chevronDown" size={13} />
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
          <span className="loc-note hide-sm">
            <Icon name="truck" size={14} /> Free delivery above {formatINR(499)}
            <span className="loc-dot" aria-hidden="true" />
            <Icon name="refresh" size={14} /> Easy 7-day returns
          </span>
        </div>
      </div>

      <nav className="main-nav" aria-label="Main">
        <div className="main-nav-inner">
          <Link to="/" className={navLink(pathname === '/')}>Home</Link>
          <Link to="/products" className={navLink(onProducts && !catParam && sortParam !== 'discount' && sortParam !== 'rating')}>Shop</Link>
          <div className={`main-nav-dropdown${catOpen ? ' open' : ''}`} ref={catRef}>
            <button type="button" className={navLink(onProducts && Boolean(catParam))}
              onClick={() => setCatOpen((v) => !v)} aria-expanded={catOpen} aria-haspopup="true">
              Categories <Icon name="chevronDown" size={14} className="main-nav-chevron" />
            </button>
            {catOpen && (
              <div className="main-nav-dropdown-panel">
                <Link to="/products" className={`main-nav-cat-link${onProducts && !catParam ? ' active' : ''}`}
                  onClick={() => setCatOpen(false)}>
                  <span className="main-nav-cat-name"><Icon name="grid" size={16} /> All Products</span>
                  <span className="main-nav-cat-count">{products.length}</span>
                </Link>
                {categoriesList.map((c) => (
                  <Link key={c.id} to={`/products?cat=${encodeURIComponent(c.name)}`}
                    className={`main-nav-cat-link${onProducts && catParam === c.name ? ' active' : ''}`}
                    onClick={() => setCatOpen(false)}>
                    <span className="main-nav-cat-name">{c.name}</span>
                    <span className="main-nav-cat-count">{catCounts[c.name] || 0}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
          <Link to="/products?sort=discount" className={navLink(onProducts && sortParam === 'discount')}>
            <Icon name="percent" size={15} /> Deals
          </Link>
          <Link to="/products?sort=rating" className={navLink(onProducts && sortParam === 'rating')}>
            <Icon name="star" size={15} /> Top Rated
          </Link>
          <Link to="/orders" className={navLink(pathname.startsWith('/orders'))}>
            <Icon name="box" size={15} /> Track Order
          </Link>

          <div className="main-nav-right">
            <Link className="main-nav-link main-nav-seller" to={isAdmin ? '/admin' : '/register'}>
              <Icon name="store" size={15} /> {isAdmin ? 'Admin' : 'Become a Seller'}
            </Link>
          </div>
        </div>
      </nav>
      {scanOpen && (
        <div className="scan-backdrop" role="dialog" aria-modal="true" aria-label="Scan a product barcode"
          onClick={() => setScanOpen(false)}>
          <div className="scan-modal" onClick={(e) => e.stopPropagation()}>
            <div className="scan-head">
              <b><Icon name="scan" size={18} /> Scan barcode</b>
              <button type="button" className="scan-close" aria-label="Close scanner" onClick={() => setScanOpen(false)}>
                <Icon name="x" size={18} />
              </button>
            </div>
            <div className="scan-view">
              <video ref={scanVideoRef} playsInline muted aria-label="Camera preview" />
              <span className="scan-frame" aria-hidden="true"><i /></span>
            </div>
            <p className="muted small">Point your camera at a product barcode. You can also type the product name in search.</p>
            <button type="button" className="btn btn-primary full" onClick={() => setScanOpen(false)}>Done</button>
          </div>
        </div>
      )}
    </header>
  );
}

const SOCIALS = [
  { name: 'Facebook', path: 'M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2-.1-2 0-3.4 1.2-3.4 3.5V11H8.5v3H11v7h2.5z' },
  { name: 'Instagram', path: 'M12 8.8A3.2 3.2 0 1 0 12 15.2 3.2 3.2 0 0 0 12 8.8zm0-2.1a5.3 5.3 0 1 1 0 10.6 5.3 5.3 0 0 1 0-10.6zm6.9-.3a1.24 1.24 0 1 1-2.48 0 1.24 1.24 0 0 1 2.48 0zM12 4.2c2.5 0 2.8 0 3.8.1 2.6.1 3.8 1.3 3.9 3.9 0 1 .1 1.3.1 3.8s0 2.8-.1 3.8c-.1 2.6-1.3 3.8-3.9 3.9-1 .1-1.3.1-3.8.1s-2.8 0-3.8-.1c-2.6-.1-3.8-1.3-3.9-3.9-.1-1-.1-1.3-.1-3.8s0-2.8.1-3.8c.1-2.6 1.3-3.8 3.9-3.9 1-.1 1.3-.1 3.8-.1M12 2.5c-2.6 0-2.9 0-3.9.1-3.4.2-5.2 2-5.4 5.4 0 1-.1 1.3-.1 4s0 3 .1 4c.2 3.4 2 5.2 5.4 5.4 1 .1 1.3.1 3.9.1s2.9 0 3.9-.1c3.4-.2 5.2-2 5.4-5.4.1-1 .1-1.3.1-4s0-3-.1-4c-.2-3.4-2-5.2-5.4-5.4-1-.1-1.3-.1-3.9-.1z' },
  { name: 'YouTube', path: 'M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.3 5 12 5 12 5s-6.3 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26.2 26.2 0 0 0 2 12a26.2 26.2 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.7 19 12 19 12 19s6.3 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26.2 26.2 0 0 0 22 12a26.2 26.2 0 0 0-.4-4.8zM10 15.2V8.8L15.5 12 10 15.2z' },
  { name: 'X', path: 'M17.9 3H21l-6.8 7.8L22.2 21h-6.3l-4.9-6.4L5.4 21H2.2l7.3-8.3L2 3h6.4l4.4 5.9L17.9 3zm-1.1 16.1h1.7L7.6 4.8H5.7l11.1 14.3z' },
];

function Newsletter() {
  const { toast } = useStore();
  const [email, setEmail] = useState(() => {
    try { return localStorage.getItem('sk_newsletter_email') || ''; } catch { return ''; }
  });
  const [done, setDone] = useState(() => {
    try { return Boolean(localStorage.getItem('sk_newsletter_email')); } catch { return false; }
  });
  const subscribe = (e) => {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      toast('Please enter a valid email address', 'error');
      return;
    }
    try { localStorage.setItem('sk_newsletter_email', value); } catch { /* storage unavailable */ }
    setDone(true);
    toast('Subscribed — offers and new launches will reach your inbox');
  };
  if (done) {
    return (
      <p className="newsletter-done"><Icon name="checkCircle" size={15} /> You are subscribed for offers &amp; new launches.</p>
    );
  }
  return (
    <form className="newsletter" onSubmit={subscribe} noValidate>
      <label className="sr-only" htmlFor="footer-newsletter">Email address for offers and new launches</label>
      <div className="newsletter-row">
        <input id="footer-newsletter" type="email" value={email} placeholder="Email for offers & new launches"
          autoComplete="email" onChange={(e) => setEmail(e.target.value)} />
        <button type="submit">Subscribe</button>
      </div>
    </form>
  );
}

export function Footer() {
  const { categoriesList, online, toast } = useStore();
  const appSoon = (store) => toast(`ShopKart app on ${store} — coming soon. Shop on the web meanwhile.`, 'info');
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <Logo light markSize={34} />
          <p className="footer-tagline">Quality products, honest prices and fast delivery — shopping made simple for every home in India.</p>
          <Newsletter />
          <div className="footer-brand-row">
            <span className="footer-social" aria-label="ShopKart on social media">
              {SOCIALS.map((s) => (
                <a key={s.name} href="#" aria-label={`ShopKart on ${s.name}`} title={s.name}
                  onClick={(e) => { e.preventDefault(); toast(`Follow ShopKart on ${s.name} — @shopkart`, 'info'); }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={s.path} /></svg>
                </a>
              ))}
            </span>
            <span className="app-badges">
              <button type="button" className="app-badge" onClick={() => appSoon('Google Play')} aria-label="Get the ShopKart app on Google Play">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 2.5v19l11-9.5L4 2.5zm12.6 8L8.9 4.1l9.7 5.5c.8.5.8 1.3 0 1.8l-2 .1zm0 3L18.6 15c.8.5.8 1.3 0 1.8l-9.7 3.1 7.7-6.4z" /></svg>
                <span><small>GET IT ON</small>Google Play</span>
              </button>
              <button type="button" className="app-badge" onClick={() => appSoon('the App Store')} aria-label="Download the ShopKart app on the App Store">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.7 12.9c0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.9-1.6 0-3.1 1-4 2.4-1.7 2.9-.4 7.3 1.2 9.7.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8-.1 0-2.5-1-2.5-3.7zM14.2 5.6c.7-.8 1.1-1.9 1-3-1 0-2.1.6-2.8 1.4-.6.7-1.2 1.9-1 3 1 .1 2.1-.6 2.8-1.4z" /></svg>
                <span><small>Download on the</small>App Store</span>
              </button>
            </span>
          </div>
        </div>
        <nav className="footer-col" aria-label="About ShopKart">
          <h4>About</h4>
          <Link to="/products">Shop all products</Link>
          <Link to="/account">Your account</Link>
          <Link to="/account/orders">Your orders</Link>
          <Link to="/orders">Track your order</Link>
          <Link to="/account/wishlist">Your wishlist</Link>
          <Link to="/cart">Your cart</Link>
          <Link to="/register">Become a Seller</Link>
          <Link to="/products?sort=discount">Today's offers</Link>
        </nav>
        <nav className="footer-col" aria-label="Categories">
          <h4>Categories</h4>
          {categoriesList.map((c) => <Link key={c.id} to={`/products?cat=${encodeURIComponent(c.name)}`}>{c.name}</Link>)}
        </nav>
        <div className="footer-col">
          <h4>Help</h4>
          <span>Payments: UPI, Cards, Netbanking, Wallets, COD</span>
          <span>Easy 7-day returns</span>
          <span>Free delivery above {formatINR(499)}</span>
          <span>Coupons: FIRST10, FESTIVE20, FREESHIP</span>
          <span>EMI &amp; exchange offers*</span>
        </div>
        <div className="footer-col">
          <h4>Consumer Policy</h4>
          <span>Return Policy</span>
          <span>Terms of Use</span>
          <span>Privacy Policy</span>
          <span>Security</span>
          <span>Grievance Redressal</span>
        </div>
        <div className="footer-col footer-contact">
          <h4>Contact</h4>
          <p>ShopKart Internet Pvt. Ltd.<br />Outer Ring Road, Bengaluru,<br />Karnataka 560103, India</p>
          <p className="footer-contact-line"><Icon name="mail" size={13} /> support@shopkart.in</p>
          <p className="footer-contact-line"><Icon name="phone" size={13} /> 1800 419 0000 (toll-free)</p>
          <p className="footer-note">GSTIN: 29AAKCS1234F1Z5 · Prices in INR, inclusive of all taxes.</p>
        </div>
      </div>
      <div className="footer-trust-row">
        <span><Icon name="truck" size={15} /> Free delivery above {formatINR(499)}</span>
        <span><Icon name="refresh" size={15} /> Easy 7-day returns</span>
        <span><Icon name="shield" size={15} /> Secure payments</span>
        <span><Icon name="checkCircle" size={15} /> 100% genuine products</span>
      </div>
      <div className="footer-bar">
        <span className="pay-badges" aria-label="Accepted payments">
          <b>UPI</b><b>VISA</b><b>Mastercard</b><b>RuPay</b><b>Net Banking</b><b>COD</b>
        </span>
        <span className="footer-copy">© 2026 ShopKart · Shop smart, live better</span>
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
  return (
    <button type="button" className={`back-to-top ${show ? 'show' : ''}`} aria-label="Back to top"
      tabIndex={show ? 0 : -1} aria-hidden={!show}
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
    { to: '/play', label: 'Play', icon: 'play', active: pathname.startsWith('/play') },
    { to: '/categories', label: 'Categories', icon: 'grid', active: pathname.startsWith('/categories') || pathname.startsWith('/products') || pathname.startsWith('/product/') },
    { to: '/account', label: 'Account', icon: 'user', active: ['/account', '/profile', '/orders', '/login', '/register', '/wishlist'].some((p) => pathname.startsWith(p)) },
    { to: '/cart', label: 'Cart', icon: 'cart', active: pathname === '/cart' || pathname === '/checkout', badge: cartCount },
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
