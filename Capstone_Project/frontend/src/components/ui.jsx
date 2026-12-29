import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { catalogById, claimedPct, deliveryDateShort, discountPct, formatINR, matchesQuery } from '../data/catalog.js';
import { expressById } from '../data/express.js';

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
  camera: <><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" /></>,
  battery: <><rect x="1" y="6" width="18" height="12" rx="2" /><line x1="23" y1="10" x2="23" y2="14" /><line x1="5" y1="10" x2="5" y2="14" /><line x1="9" y1="10" x2="9" y2="14" /><line x1="13" y1="10" x2="13" y2="14" /></>,
  cpu: <><rect x="4" y="4" width="16" height="16" rx="2" /><rect x="9" y="9" width="6" height="6" /><path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3" /></>,
  monitor: <><rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></>,
  wifi: <><path d="M5 12.55a11 11 0 0 1 14.08 0" /><path d="M1.42 9a16 16 0 0 1 21.16 0" /><path d="M8.53 16.11a6 6 0 0 1 6.95 0" /><line x1="12" y1="20" x2="12.01" y2="20" /></>,
  droplet: <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />,
  ruler: <><path d="M21.3 8.7l-5.6-5.6a1 1 0 0 0-1.4 0L2.7 14.7a1 1 0 0 0 0 1.4l5.6 5.6a1 1 0 0 0 1.4 0L21.3 10.1a1 1 0 0 0 0-1.4z" /><path d="M7.5 10.5l2 2M10.5 7.5l2 2M13.5 4.5l2 2" /></>,
  edit: <><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></>,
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
  const catalogPhoto = catalogById[String(id ?? p?.id)]?.image || expressById[String(id ?? p?.id)]?.image;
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

// Quick view: preview without leaving the listing; full details still
// open on the product's own page.
export function QuickView({ p, onClose }) {
  const { addToCart, toggleWishlist, inWishlist, isAdmin } = useStore();
  const navigate = useNavigate();
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose]);
  if (!p) return null;
  const wished = inWishlist(p.id);
  return (
    <div className="quickview-backdrop" role="dialog" aria-modal="true" aria-label={`Quick view: ${p.name}`}
      onClick={onClose}>
      <div className="quickview" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="quickview-close" aria-label="Close quick view" onClick={onClose}>
          <Icon name="x" size={18} />
        </button>
        <Link to={`/product/${p.id}`} className="quickview-img" onClick={onClose}><ProductImg p={p} /></Link>
        <div className="quickview-body">
          <small className="quickview-brand">{p.brand} · {p.category}</small>
          <Link to={`/product/${p.id}`} className="quickview-name" onClick={onClose}>{p.name}</Link>
          <div className="card-rating"><RatingPill rating={p.rating} /><Stars rating={p.rating} size={15} />
            <span className="muted">({Number(p.ratingCount).toLocaleString('en-IN')})</span>
            {p.assured && <Assured compact />}</div>
          <Price p={p} big />
          {isAdmin
            ? <p className="muted small">Stock: <b>{p.stock}</b> · {p.stock <= 0 ? 'Out of stock' : p.stock < 30 ? 'Low stock' : 'In stock'} · SKU SK-{String(p.id).padStart(4, '0')}</p>
            : <p className="muted small">EMI from {formatINR(Math.max(99, Math.round(p.price / 12)))}/month · {p.price >= 499 ? 'Free delivery' : 'Delivery ₹49'} · COD available</p>}
          <ul className="quickview-points">
            {(p.highlights || []).slice(0, 4).map((h) => <li key={h}><Icon name="check" size={14} strokeWidth={3} /> {h}</li>)}
          </ul>
          <div className="quickview-actions">
            {isAdmin ? (<>
              <Link className="btn btn-cart" to={`/admin?tab=Products&edit=${p.id}`} onClick={onClose}><Icon name="edit" size={16} /> Edit Product</Link>
              <Link className="btn btn-buy" to="/admin?tab=Inventory" onClick={onClose}><Icon name="list" size={15} /> Manage Stock</Link>
            </>) : (<>
            <button type="button" className="btn btn-cart" disabled={p.stock <= 0}
              onClick={() => addToCart(p.id)}><Icon name="cart" size={16} /> Add to Cart</button>
            <button type="button" className="btn btn-buy" disabled={p.stock <= 0}
              onClick={() => { onClose(); addToCart(p.id, 1, true); navigate('/checkout'); }}>
              <Icon name="bolt" size={15} filled /> Buy Now</button>
            <button type="button" className="btn" onClick={() => toggleWishlist(p.id)}>
              <Icon name="heart" size={15} filled={wished} /> {wished ? 'Saved' : 'Wishlist'}</button>
            </>)}
          </div>
          <Link to={`/product/${p.id}`} className="quickview-full" onClick={onClose}>
            View full details, 360° view &amp; specifications <Icon name="chevronRight" size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ProductCard({ p, showClaimed = false }) {
  const { toggleWishlist, inWishlist, isAdmin } = useStore();
  const wished = inWishlist(p.id);
  const [pop, setPop] = useState(false);
  const claimed = claimedPct(p);
  const claimedRef = useRef(null);
  const [claimedInView, setClaimedInView] = useState(false);
  const [quick, setQuick] = useState(false);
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
      {!isAdmin && <button type="button" className={`heart ${wished ? 'active' : ''} ${pop ? 'pop' : ''}`}
        onAnimationEnd={() => setPop(false)}
        onClick={() => { setPop(true); toggleWishlist(p.id); }}
        aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}>
        <Icon name="heart" size={18} filled={wished} />
      </button>}
      {discountPct(p) >= 40 && <span className="badge-best">{discountPct(p)}% OFF</span>}
      <div className="card-img-wrap">
        <Link to={`/product/${p.id}`} className="card-img"><ProductImg p={p} loading="lazy" /></Link>
      </div>
      <div className="card-body">
        <Link to={`/product/${p.id}`} className="card-name" title={p.name}>{p.name}</Link>
        <div className="card-rating">
          <RatingPill rating={p.rating} />
          <span className="muted">({Number(p.ratingCount).toLocaleString('en-IN')})</span>
          {p.assured && <Assured compact />}
        </div>
        <Price p={p} />
        {isAdmin
          ? <div className="card-bank admin-card-note"><Icon name="box" size={13} /> Stock {p.stock} · {p.category} · SKU SK-{String(p.id).padStart(4, '0')}</div>
          : p.express
            ? <div className="card-bank express-card-note"><Icon name="bolt" size={13} filled /> {p.unit} · {p.freshness}% fresh · Express delivery</div>
            : <div className="card-bank">{formatINR(Math.round(p.price * 0.9))} with Bank offer</div>}
        {p.stock <= 0
          ? <div className="stock out">Out of stock</div>
          : p.stock < 30 && <div className="stock low">Only {p.stock} left</div>}
        <div className="card-actions">
          {isAdmin ? (<>
            <Link className="card-action-btn admin-action-btn" to={`/admin?tab=Products&edit=${p.id}`}>
              <Icon name="edit" size={15} /> Edit Product
            </Link>
            <Link className="card-action-btn" to={`/product/${p.id}`}>
              <Icon name="eye" size={15} /> View Details
            </Link>
          </>) : (<>
            <button type="button" className="card-action-btn" onClick={() => setQuick(true)}>
              <Icon name="eye" size={15} /> Quick View
            </button>
            <CompareSlot p={p} />
          </>)}
        </div>
        {showClaimed && !isAdmin && (
          <div className="claimed" ref={claimedRef}>
            <div className="claimed-bar"><i style={{ width: claimedInView ? `${claimed}%` : '0%' }} /></div>
            <span>{claimed}% claimed</span>
          </div>
        )}
      </div>
      {quick && <QuickView p={p} onClose={() => setQuick(false)} />}
    </article>
  );
}

// Compare button is injected by Compare.jsx registration to avoid an
// import cycle (Compare imports Icon/ProductImg from this file).
let CompareSlotImpl = null;
export function registerCompareButton(fn) { CompareSlotImpl = fn; }
function CompareSlot({ p }) {
  const [, force] = useState(0);
  useEffect(() => { if (!CompareSlotImpl) { const t = setTimeout(() => force(1), 0); return () => clearTimeout(t); } return undefined; }, []);
  return CompareSlotImpl ? <CompareSlotImpl p={p} /> : null;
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

const STRIP = [
  { label: 'For You', icon: 'sparkles', to: '/' },
  { label: 'Express Grocery', icon: 'bolt', to: '/express', slug: 'express' },
  { label: 'Fashion', icon: 'shirt', to: '/category/fashion', slug: 'fashion' },
  { label: 'Mobiles', icon: 'smartphone', to: '/category/electronics', slug: 'electronics' },
  { label: 'Electronics', icon: 'bolt', to: '/category/electronics', slug: 'electronics' },
  { label: 'Beauty', icon: 'gift', to: '/category/beauty', slug: 'beauty' },
  { label: 'Home', icon: 'home', to: '/category/home-kitchen', slug: 'home-kitchen' },
  { label: 'Appliances', icon: 'refresh', to: '/category/appliances', slug: 'appliances' },
  { label: 'Deals', icon: 'percent', to: '/deals', slug: 'deals' },
  { label: 'Brands', icon: 'store', to: '/brands', slug: 'brands' },
  { label: 'Sports', icon: 'activity', to: '/category/sports', slug: 'sports' },
  { label: 'Books', icon: 'book', to: '/category/books', slug: 'books' },
  { label: 'Compare', icon: 'layers', to: '/compare', slug: 'compare' },
  { label: 'Help', icon: 'info', to: '/help', slug: 'help' },
];

const ADMIN_STRIP = [
  { label: 'Dashboard', icon: 'chart', to: '/admin' },
  { label: 'Products', icon: 'box', to: '/admin?tab=Products' },
  { label: 'Categories', icon: 'layers', to: '/admin?tab=Categories' },
  { label: 'Inventory', icon: 'list', to: '/admin?tab=Inventory' },
  { label: 'Orders', icon: 'truck', to: '/admin?tab=Orders' },
  { label: 'Payments', icon: 'card', to: '/admin?tab=Payments' },
  { label: 'Delivery', icon: 'location', to: '/admin?tab=Delivery' },
  { label: 'Users', icon: 'users', to: '/admin?tab=Users' },
  { label: 'Reviews', icon: 'star', to: '/admin?tab=Reviews' },
  { label: 'Catalogue', icon: 'store', to: '/products' },
  { label: 'Profile', icon: 'user', to: '/account/settings' },
  { label: 'Help', icon: 'info', to: '/help' },
];

export function Header() {
  const { cartCount, wishlist, user, logout, online, products, categoriesList, location, setLocation, myOrders, toast } = useStore();
  const [q, setQ] = useState('');
  const [showSug, setShowSug] = useState(false);
  const [menu, setMenu] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [locOpen, setLocOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [city, setCity] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const scanVideoRef = useRef(null);
  useEffect(() => {
    // Wide hysteresis: compacting removes ~100px of header height, which
    // shifts scrollY by up to that much (scroll anchoring). The old 90/40
    // band was narrower than the height change, so near the threshold the
    // header oscillated full <-> compact forever (user video). Shrink only
    // well past the delta, expand only near the very top.
    const onScroll = () => setScrolled((prev) => (prev ? window.scrollY > 50 : window.scrollY > 180));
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
      
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { setShowSug(false); setMenu(false); setLocOpen(false); setMoreOpen(false); }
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
    setShowSug(false); setMenu(false); setLocOpen(false); setMoreOpen(false); setScanOpen(false);
  }, [pathname, locSearch]);

  const search = (e) => {
    e.preventDefault(); setShowSug(false);
    if (isAdmin) { navigate(`/products${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`); return; }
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
    <header className={`header hdr-${pathname.split('/')[1] || 'home'} ${scrolled ? 'header-scrolled' : ''}`}>
      <nav className="svc-tabs" aria-label={isAdmin ? 'ShopKart admin' : 'ShopKart services'}>
        <div className="svc-tabs-inner">
          {isAdmin ? (<>
            <Link to="/admin" className={`svc-tab svc-tab-home${pathname === '/admin' ? ' on' : ''}`}>
              <LogoMark size={24} /><span>ShopKart Admin</span>
            </Link>
            {[['Dashboard','chart'],['Products','box'],['Orders','truck'],['Users','users'],['Inventory','list'],['Delivery','location'],['Reviews','star']].map(([t,icon]) => (
              <Link key={t} to={`/admin?tab=${t}`} className="svc-tab">
                <span className="svc-tab-icon"><Icon name={icon} size={17} /></span><span>{t}</span>
              </Link>
            ))}
          </>) : (<>
          <Link to="/" className={`svc-tab svc-tab-home${pathname.startsWith('/services') || pathname.startsWith('/express') ? '' : ' on'}`}
            aria-current={pathname.startsWith('/services') ? undefined : 'page'}>
            <LogoMark size={24} /><span>ShopKart</span>
          </Link>
          <Link to="/express" className={`svc-tab svc-tab-express${pathname.startsWith('/express') ? ' on' : ''}`}>
            <span className="svc-tab-icon"><Icon name="bolt" size={17} filled /></span>
            <span>Express<small>Grocery in minutes</small></span>
          </Link>
          <Link to="/services/loans" className={`svc-tab svc-tab-extra${pathname === '/services/loans' ? ' on' : ''}`}>
            <span className="svc-tab-icon"><Icon name="wallet" size={17} /></span>
            <span>Loans<small>EMI &amp; Pay Later</small></span>
          </Link>
          <Link to="/services/travel" className={`svc-tab${pathname === '/services/travel' ? ' on' : ''}`}>
            <span className="svc-tab-icon"><Icon name="plane" size={17} /></span>
            <span>Travel<small>Trips &amp; stays</small></span>
          </Link>
          <Link to="/services/value" className={`svc-tab svc-tab-extra${pathname === '/services/value' ? ' on' : ''}`}>
            <span className="svc-tab-icon"><Icon name="percent" size={17} /></span>
            <span>Value Deals<small>Coupons &amp; offers</small></span>
          </Link>
          <span className="loc-wrap hdr-loc" ref={locRef}>
            <button type="button" className="loc-btn" onClick={toggleLocation} aria-expanded={locOpen} aria-haspopup="true">
              <Icon name="location" size={14} />
              <span className="loc-text">{hasLocation
                ? <><b>HOME</b> {location.city ? `${location.city} ` : ''}{location.pincode}</>
                : <>Location not set&nbsp;<b className="loc-select">Select delivery location</b></>}</span>
              <Icon name="chevronRight" size={13} />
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
          </>)}
        </div>
      </nav>
      <div className="header-inner" ref={boxRef}>
        <form className="search" onSubmit={search} role="search">
          <span className="search-lead" aria-hidden="true"><Icon name="search" size={17} /></span>
          <input value={q} onChange={(e) => { setQ(e.target.value); setShowSug(true); }} onFocus={() => setShowSug(true)}
            placeholder={isAdmin ? 'Search products to manage' : 'Search for Products, Brands and More'} aria-label="Search products" />
          <button type="button" className={`search-icon-btn${listening ? ' listening' : ''}`}
            onClick={startVoiceSearch} aria-label="Search by voice" title="Search by voice">
            <Icon name="mic" size={18} />
          </button>
          <button type="button" className="search-icon-btn" onClick={() => setScanOpen(true)}
            aria-label="Scan a product barcode" title="Scan barcode">
            <Icon name="scan" size={18} />
          </button>
          <button type="submit" className="search-submit" aria-label="Search"><Icon name="search" size={17} /></button>
          {showSug && suggestions.length > 0 && (
            <div className="suggestions">
              {q.trim().length < 2 && <div className="sug-head">{isAdmin ? 'Products to manage' : 'Trending on ShopKart'}</div>}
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
                      {online === null ? 'Connecting to server…' : online ? 'Connected to server' : 'Shopping catalog'}
                    </small>
                  </div>
                  {isAdmin ? (<>
                    <Link to="/admin" onClick={() => setMenu(false)}><Icon name="chart" size={16} /> Admin Dashboard</Link>
                    <Link to="/admin?tab=Products" onClick={() => setMenu(false)}><Icon name="box" size={16} /> Manage Products</Link>
                    <Link to="/admin?tab=Orders" onClick={() => setMenu(false)}><Icon name="truck" size={16} /> Manage Orders{activeOrders ? ` (${activeOrders} active)` : ''}</Link>
                    <Link to="/admin?tab=Users" onClick={() => setMenu(false)}><Icon name="users" size={16} /> Manage Users</Link>
                    <Link to="/account/settings" onClick={() => setMenu(false)}><Icon name="user" size={16} /> Admin Profile &amp; Settings</Link>
                  </>) : (<>
                    <Link to="/account" onClick={() => setMenu(false)}><Icon name="user" size={16} /> My Account</Link>
                    <Link to="/account/orders" onClick={() => setMenu(false)}><Icon name="box" size={16} /> My Orders{activeOrders ? ` (${activeOrders} active)` : ''}</Link>
                    <Link to="/account/wishlist" onClick={() => setMenu(false)}><Icon name="heart" size={16} /> My Wishlist ({wishlist.length})</Link>
                  </>)}
                  <button type="button" onClick={() => { setMenu(false); logout(); navigate('/'); }}>
                    <Icon name="lock" size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link className="nav-btn account-btn" to="/login"
                state={{ from: pathname + locSearch }} aria-label="Login to your ShopKart account">
                <Icon name="user" size={18} /><span>Login</span>
              </Link>
              <Link className="nav-btn signup-btn hide-sm" to="/register"
                state={{ from: pathname + locSearch }}>Sign Up</Link>
            </>
          )}
          <div className="account more-wrap">
            <button type="button" className="nav-btn" onClick={() => { setMoreOpen((m) => !m); setMenu(false); }} aria-expanded={moreOpen} aria-haspopup="true">
              <span>More</span><Icon name="chevronDown" size={13} />
            </button>
            {moreOpen && (
              <div className="dropdown more-dropdown">
                {isAdmin ? (<>
                  <Link to="/admin" onClick={() => setMoreOpen(false)}><Icon name="chart" size={15} /> Admin Dashboard</Link>
                  <Link to="/admin?tab=Products" onClick={() => setMoreOpen(false)}><Icon name="box" size={15} /> Manage Products</Link>
                  <Link to="/admin?tab=Inventory" onClick={() => setMoreOpen(false)}><Icon name="list" size={15} /> Inventory</Link>
                  <Link to="/admin?tab=Orders" onClick={() => setMoreOpen(false)}><Icon name="truck" size={15} /> Orders</Link>
                  <Link to="/admin?tab=Payments" onClick={() => setMoreOpen(false)}><Icon name="card" size={15} /> Payments &amp; Reports</Link>
                  <Link to="/admin?tab=Delivery" onClick={() => setMoreOpen(false)}><Icon name="location" size={15} /> Delivery</Link>
                  <Link to="/admin?tab=Users" onClick={() => setMoreOpen(false)}><Icon name="users" size={15} /> Users</Link>
                  <Link to="/admin?tab=Reviews" onClick={() => setMoreOpen(false)}><Icon name="star" size={15} /> Reviews</Link>
                  <Link to="/help" onClick={() => setMoreOpen(false)}><Icon name="info" size={15} /> Help Centre</Link>
                </>) : (<>
                <Link to="/register" onClick={() => setMoreOpen(false)}><Icon name="store" size={15} /> Become a Seller</Link>
                <button type="button" onClick={() => { setMoreOpen(false); toast('Notification settings saved for this device.', 'info'); }}><Icon name="info" size={15} /> Notification Settings</button>
                <button type="button" onClick={() => { setMoreOpen(false); toast('24x7 Customer Care: +91 9142552982 · abhishek842634@gmail.com', 'info'); }}><Icon name="phone" size={15} /> 24x7 Customer Care</button>
                <button type="button" onClick={() => { setMoreOpen(false); toast('Advertise on ShopKart — write to abhishek842634@gmail.com', 'info'); }}><Icon name="chart" size={15} /> Advertise</button>
                <Link to="/services/loans" onClick={() => setMoreOpen(false)}><Icon name="wallet" size={15} /> Loans &amp; Pay Later</Link>
                <Link to="/services/value" onClick={() => setMoreOpen(false)}><Icon name="percent" size={15} /> Value Deals</Link>
                <Link to="/orders" onClick={() => setMoreOpen(false)}><Icon name="truck" size={15} /> Track Order</Link>
                <Link to="/deals" onClick={() => setMoreOpen(false)}><Icon name="percent" size={15} /> Deals of the Day</Link>
                <Link to="/brands" onClick={() => setMoreOpen(false)}><Icon name="store" size={15} /> Shop by Brand</Link>
                <Link to="/category/appliances" onClick={() => setMoreOpen(false)}><Icon name="refresh" size={15} /> Appliances</Link>
                <Link to="/compare" onClick={() => setMoreOpen(false)}><Icon name="layers" size={15} /> Compare Products</Link>
                <Link to="/help" onClick={() => setMoreOpen(false)}><Icon name="info" size={15} /> Help Centre</Link>
                </>)}
              </div>
            )}
          </div>
          {!isAdmin && <Link className="nav-btn nav-cart" to="/cart">
            <Icon name="cart" size={20} /><span className="hide-sm">Cart</span>
            {cartCount > 0 && <em key={cartCount} className="count badge-bounce">{cartCount}</em>}
          </Link>}
        </nav>
      </div>

      <nav className="cat-strip14" aria-label={isAdmin ? 'Manage ShopKart' : 'Shop by category'}>
        {(isAdmin ? ADMIN_STRIP : STRIP).map((c) => {
          const active = c.to === '/' ? pathname === '/' : (pathname + locSearch) === c.to || pathname === c.to;
          return (
            <Link key={c.label} to={c.to} className={`strip-item${active ? ' on' : ''}`} aria-current={active ? 'page' : undefined}>
              <span className="strip-icon"><Icon name={c.icon} size={25} strokeWidth={1.6} /></span>
              <span className="strip-label">{c.label}</span>
            </Link>
          );
        })}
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

/* Minimal top bar for login/register/forgot-password only (user
   reference 2026-12-29): logo left, search centre, Login/Sign Up/
   More/Cart right. No service tabs, location row or category strip. */
export function AuthHeader() {
  const { cartCount, user, isAdmin } = useStore();
  const [q, setQ] = useState('');
  const [moreOpen, setMoreOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const moreRef = useRef(null);
  useEffect(() => { setMoreOpen(false); }, [pathname]);
  useEffect(() => {
    const close = (e) => { if (!moreRef.current?.contains(e.target)) setMoreOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setMoreOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', onKey); };
  }, []);
  const search = (e) => {
    e.preventDefault();
    navigate(`/products${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
  };
  return (
    <header className="auth-header">
      <div className="auth-header-inner">
        <Link to={isAdmin ? '/admin' : '/'} className="auth-logo" aria-label={isAdmin ? 'ShopKart admin dashboard' : 'ShopKart home'}>
          <LogoMark size={34} /><span>Shop<em>Kart</em></span>
        </Link>
        <form className="auth-search" onSubmit={search} role="search">
          <span aria-hidden="true"><Icon name="search" size={17} /></span>
          <input value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Search for Products, Brands and More" aria-label="Search products" />
        </form>
        <nav className="auth-header-nav" aria-label="Login, sign up and cart">
          {user ? (
            <Link className="auth-nav-btn" to={isAdmin ? '/admin' : '/account'}>
              <Icon name="user" size={18} /><span>{user.name.split(' ')[0]}{isAdmin ? ' (Admin)' : ''}</span>
            </Link>
          ) : (
            <>
              <Link className={`auth-nav-btn${pathname === '/login' ? ' on' : ''}`} to="/login">
                <Icon name="user" size={18} /><span>Login</span><Icon name="chevronDown" size={13} className="hide-sm" />
              </Link>
              <Link className={`auth-nav-btn auth-signup hide-sm${pathname === '/register' ? ' on' : ''}`} to="/register">Sign Up</Link>
            </>
          )}
          <div className="account more-wrap" ref={moreRef}>
            <button type="button" className="auth-nav-btn" onClick={() => setMoreOpen((m) => !m)}
              aria-expanded={moreOpen} aria-haspopup="true">
              <span>More</span><Icon name="chevronDown" size={13} />
            </button>
            {moreOpen && (
              <div className="dropdown more-dropdown">
                {isAdmin ? (<>
                  <Link to="/admin" onClick={() => setMoreOpen(false)}><Icon name="chart" size={15} /> Admin Dashboard</Link>
                  <Link to="/admin?tab=Products" onClick={() => setMoreOpen(false)}><Icon name="box" size={15} /> Manage Products</Link>
                  <Link to="/admin?tab=Orders" onClick={() => setMoreOpen(false)}><Icon name="truck" size={15} /> Manage Orders</Link>
                  <Link to="/help" onClick={() => setMoreOpen(false)}><Icon name="info" size={15} /> Help Centre</Link>
                </>) : (<>
                <Link to="/deals" onClick={() => setMoreOpen(false)}><Icon name="percent" size={15} /> Deals of the Day</Link>
                <Link to="/express" onClick={() => setMoreOpen(false)}><Icon name="bolt" size={15} /> ShopKart Express Grocery</Link>
                <Link to="/orders" onClick={() => setMoreOpen(false)}><Icon name="truck" size={15} /> Track Order</Link>
                <Link to="/help" onClick={() => setMoreOpen(false)}><Icon name="info" size={15} /> Help Centre</Link>
                <Link to="/contact" onClick={() => setMoreOpen(false)}><Icon name="phone" size={15} /> 24x7 Customer Care</Link>
                </>)}
              </div>
            )}
          </div>
          {!isAdmin && <Link className="auth-nav-btn nav-cart" to="/cart">
            <Icon name="cart" size={20} /><span className="hide-sm">Cart</span>
            {cartCount > 0 && <em key={cartCount} className="count badge-bounce">{cartCount}</em>}
          </Link>}
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  const { categoriesList, online, toast, isAdmin } = useStore();
  if (isAdmin) return (
    <footer className="footer admin-footer">
      <div className="footer-grid">
        <nav className="footer-col" aria-label="Admin">
          <h4>ShopKart Admin</h4>
          <Link to="/admin">Dashboard</Link>
          <Link to="/admin?tab=Products">Manage Products</Link>
          <Link to="/admin?tab=Categories">Categories</Link>
          <Link to="/admin?tab=Inventory">Inventory</Link>
        </nav>
        <nav className="footer-col" aria-label="Operations">
          <h4>Operations</h4>
          <Link to="/admin?tab=Orders">Orders</Link>
          <Link to="/admin?tab=Payments">Payments &amp; Reports</Link>
          <Link to="/admin?tab=Delivery">Delivery</Link>
          <Link to="/admin?tab=Reviews">Reviews</Link>
        </nav>
        <nav className="footer-col" aria-label="People and help">
          <h4>People &amp; Help</h4>
          <Link to="/admin?tab=Users">Users</Link>
          <Link to="/account/settings">Admin Profile &amp; Settings</Link>
          <Link to="/help">Help Centre</Link>
          <Link to="/contact">Contact Support</Link>
        </nav>
        <div className="footer-col footer-contact">
          <h4>ShopKart</h4>
          <p>ShopKart Admin Console<br />Bengaluru, India</p>
          <p className="footer-contact-line"><Icon name="mail" size={12} /> <a href="mailto:abhishek842634@gmail.com">abhishek842634@gmail.com</a></p>
          <p className="footer-contact-line"><Icon name="phone" size={12} /> <a href="tel:+919142552982">+91 9142552982</a></p>
        </div>
      </div>
      <div className="footer-bar">
        <Link to="/admin" style={{ color: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 5 }}><Icon name="chart" size={13} /> Admin Dashboard</Link>
        <Link to="/help" style={{ color: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 5 }}><Icon name="phone" size={13} /> Help Centre</Link>
        <span className="footer-copy">© 2026 ShopKart Admin · Shop smart, live better</span>
        <span className="footer-status" title="Backend connection status">
          <i className={online === null ? 'dot checking' : online ? 'dot on' : 'dot off'} />
          {online === null ? 'Connecting…' : online ? 'Server connected' : 'Local data'}
        </span>
      </div>
    </footer>
  );
  return (
    <footer className="footer">
      <div className="footer-grid">
        <nav className="footer-col" aria-label="About ShopKart">
          <h4>About</h4>
          <Link to="/contact">Contact Us</Link>
          <Link to="/about">About Us</Link>
          <Link to="/account/orders">Your Orders</Link>
          <Link to="/orders">Track Order</Link>
          <Link to="/register">Become a Seller</Link>
          <Link to="/deals">Today's Offers</Link>
          <Link to="/brands">Shop by Brand</Link>
          <Link to="/compare">Compare Products</Link>
          <Link to="/express">ShopKart Express Grocery</Link>
          <Link to="/cart">Your Cart</Link>
        </nav>
        <nav className="footer-col" aria-label="Our brands and categories">
          <h4>Our Brands</h4>
          {categoriesList.map((c) => <Link key={c.id} to={`/products?cat=${encodeURIComponent(c.name)}`}>{c.name}</Link>)}
          <Link to="/services/travel">ShopKart Travel</Link>
          <Link to="/services/loans">ShopKart Loans</Link>
        </nav>
        <div className="footer-col">
          <h4>Help</h4>
          <Link to="/help">Payments &amp; EMI</Link><Link to="/help">Shipping &amp; Delivery</Link>
          <Link to="/help">Cancellation &amp; Returns</Link>
          <Link to="/help">FAQ</Link><Link to="/contact">Contact Support</Link>
          <Link to="/orders">Track Your Order</Link>
          <span>UPI, Cards, Netbanking, COD</span>
        </div>
        <div className="footer-col">
          <h4>Consumer Policy</h4>
          <Link to="/help">Cancellation &amp; Returns</Link><Link to="/help">Terms Of Use</Link>
          <Link to="/help">Security &amp; OTP</Link><Link to="/about">Privacy &amp; About Us</Link>
          <Link to="/categories">Sitemap — All Categories</Link><Link to="/contact">Grievance Redressal</Link>
        </div>
        <div className="footer-col footer-contact">
          <h4>Mail Us</h4>
          <p>ShopKart<br />Bengaluru, India</p>
          <p className="footer-contact-line"><Icon name="mail" size={12} /> <a href="mailto:abhishek842634@gmail.com">abhishek842634@gmail.com</a></p>
          <p className="footer-contact-line"><Icon name="phone" size={12} /> <a href="tel:+919142552982">+91 9142552982</a></p>
          <Newsletter />
        </div>
        <div className="footer-col footer-contact">
          <h4>Registered Office Address</h4>
          <p>ShopKart<br />Bengaluru, India<br />Email: <a href="mailto:abhishek842634@gmail.com">abhishek842634@gmail.com</a><br />Phone: <a href="tel:+919142552982">+91 9142552982</a></p>
          <span className="footer-social" aria-label="ShopKart on social media">
            {SOCIALS.map((x) => (
              <button key={x.name} type="button" className="footer-social-btn" aria-label={`ShopKart on ${x.name}`} title={x.name}
                onClick={() => toast(`Follow ShopKart on ${x.name} — @shopkart`, 'info')}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={x.path} /></svg>
              </button>
            ))}
          </span>
        </div>
      </div>
      <div className="footer-bar">
        <Link to="/register" style={{ color: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 5 }}><Icon name="store" size={13} /> Become a Seller</Link>
        <Link to="/deals" style={{ color: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 5 }}><Icon name="percent" size={13} /> Deals</Link>
        <Link to="/services/value" style={{ color: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 5 }}><Icon name="gift" size={13} /> Gift Cards</Link>
        <Link to="/help" style={{ color: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 5 }}><Icon name="phone" size={13} /> Help Centre</Link>
        <span className="pay-badges" aria-label="Accepted payments"><b>UPI</b><b>VISA</b><b>Mastercard</b><b>RuPay</b><b>COD</b></span>
        <span className="footer-copy">© 2026 ShopKart · Shop smart, live better</span>
        <span className="footer-status" title="Backend connection status">
          <i className={online === null ? 'dot checking' : online ? 'dot on' : 'dot off'} />
          {online === null ? 'Connecting…' : online ? 'Server connected' : 'Shopping catalog'}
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
  const { cartCount, user, isAdmin } = useStore();
  const { pathname } = useLocation();
  const items = isAdmin ? [
    { to: '/admin', label: 'Dashboard', icon: 'chart', active: pathname === '/admin' },
    { to: '/admin?tab=Products', label: 'Products', icon: 'box', active: false },
    { to: '/admin?tab=Orders', label: 'Orders', icon: 'truck', active: false },
    { to: '/admin?tab=Users', label: 'Users', icon: 'users', active: false },
    { to: '/account/settings', label: 'Profile', icon: 'user', active: pathname.startsWith('/account') },
  ] : [
    { to: '/', label: 'Home', icon: 'home', active: pathname === '/' },
    { to: '/express', label: 'Express', icon: 'bolt', active: pathname.startsWith('/express') },
    { to: '/categories', label: 'Categories', icon: 'grid', active: pathname.startsWith('/categories') || pathname.startsWith('/products') || pathname.startsWith('/product/') },
    { to: user ? '/account' : '/login', label: user ? 'Account' : 'Login', icon: 'user', active: ['/account', '/profile', '/orders', '/login', '/register', '/wishlist'].some((p) => pathname.startsWith(p)) },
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
