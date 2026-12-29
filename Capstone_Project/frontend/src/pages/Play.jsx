import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { Assured, Icon, Price, ProductImg, RatingPill } from '../components/ui.jsx';
import { discountPct, formatINR } from '../data/catalog.js';

// ShopKart Play — dark, video-style deal feed. Cards animate the product
// photo (Ken Burns); tapping opens a player that slides through the
// product's gallery views with a progress bar. "Live Deals" items are
// ShopKart deal shows, labelled as such.
const SLIDE_MS = 2600;

const viewsLabel = (p) => {
  const n = 1200 + ((Number(p.id) * 733 + Number(p.ratingCount || 0)) % 48000);
  return n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(n);
};
const likesLabel = (p) => {
  const n = 240 + ((Number(p.id) * 389 + Number(p.ratingCount || 0)) % 9600);
  return n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(n);
};

function PlayerModal({ p, live, onClose }) {
  const { addToCart, toggleWishlist, inWishlist } = useStore();
  const navigate = useNavigate();
  const images = useMemo(() => {
    const list = (p.views || p.gallery || [])
      .map((v) => (typeof v === 'string' ? { src: v } : v))
      .filter((v) => v?.src);
    return list.length ? list : [{ src: p.image }].filter((v) => v.src);
  }, [p]);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const wished = inWishlist(p.id);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  useEffect(() => {
    if (!playing || images.length < 2) return undefined;
    const started = Date.now() - progress * SLIDE_MS;
    const t = setInterval(() => {
      const done = (Date.now() - started) / SLIDE_MS;
      if (done >= 1) {
        setIdx((i) => (i + 1) % images.length);
        setProgress(0);
      } else setProgress(done);
    }, 50);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, idx, images.length]);

  return (
    <div className="play-backdrop" role="dialog" aria-modal="true" aria-label={`${p.name} deal show`} onClick={onClose}>
      <div className="play-player" onClick={(e) => e.stopPropagation()}>
        <div className="play-stage">
          {images.map((v, i) => (
            <img key={v.src + i} src={v.src} alt={i === idx ? p.name : ''} aria-hidden={i !== idx}
              className={`play-stage-img${i === idx ? ' on' : ''}${playing ? ' kenburns' : ''}`}
              style={{ '--flip': v.flip ? -1 : 1, filter: v.shade ? 'brightness(.94)' : undefined,
                objectPosition: v.crop === 'side' ? '78% 50%' : v.crop === 'detail' ? '50% 30%' : '50% 50%' }}
              onError={(e) => { e.currentTarget.style.display = 'none'; }} />
          ))}
          <div className="play-stage-shade" aria-hidden="true" />
          <div className="play-progress" aria-hidden="true">
            {images.map((v, i) => (
              <span key={v.src + i} className="play-progress-seg">
                <i style={{ width: i < idx ? '100%' : i === idx ? `${Math.round((images.length < 2 ? 1 : progress) * 100)}%` : '0%' }} />
              </span>
            ))}
          </div>
          <div className="play-stage-top">
            {live
              ? <span className="live-badge"><i /> LIVE</span>
              : <span className="play-show-badge"><Icon name="play" size={11} filled /> Deal Show</span>}
            <span className="play-creator"><Icon name="store" size={13} /> {p.brand} Official Store</span>
            <button type="button" className="play-close" aria-label="Close player" onClick={onClose}>
              <Icon name="x" size={18} />
            </button>
          </div>
          <button type="button" className="play-toggle" aria-label={playing ? 'Pause' : 'Play'}
            onClick={() => setPlaying((v) => !v)}>
            <Icon name={playing ? 'pause' : 'play'} size={26} filled={!playing} />
          </button>
          <div className="play-stage-side">
            <button type="button" className={wished ? 'on' : ''} aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
              onClick={() => toggleWishlist(p.id)}>
              <Icon name="heart" size={21} filled={wished} />
              <small>{likesLabel(p)}</small>
            </button>
            <span className="play-side-views"><Icon name="eye" size={21} /><small>{viewsLabel(p)}</small></span>
          </div>
        </div>
        <div className="play-player-body">
          <div className="play-player-meta">
            <RatingPill rating={p.rating} />
            <span className="muted">({Number(p.ratingCount).toLocaleString('en-IN')})</span>
            {p.assured && <Assured compact />}
            {discountPct(p) > 0 && <span className="play-off">{discountPct(p)}% off today</span>}
          </div>
          <h2>{p.name}</h2>
          <Price p={p} big />
          <div className="m-bank">{formatINR(Math.round(p.price * 0.9))} with Bank offer</div>
          <div className="play-player-actions">
            <button type="button" className="btn btn-cart" onClick={() => addToCart(p.id)}>
              <Icon name="cart" size={17} /> Add to Cart
            </button>
            <button type="button" className="btn btn-primary"
              onClick={() => { onClose(); navigate(`/product/${p.id}`); }}>
              View Product <Icon name="chevronRight" size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Play() {
  const { products, toggleWishlist, inWishlist, loadingProducts } = useStore();
  const [tab, setTab] = useState('explore'); // explore | live
  const [open, setOpen] = useState(null); // {p, live}

  const explore = useMemo(
    () => [...products].sort((a, b) => b.ratingCount - a.ratingCount).slice(0, 16), [products]);
  const liveDeals = useMemo(
    () => [...products].sort((a, b) => discountPct(b) - discountPct(a)).slice(0, 12), [products]);
  const items = tab === 'live' ? liveDeals : explore;

  return (
    <main className="play-page">
      <div className="play-head">
        <div className="play-tabs" role="tablist" aria-label="Play feed">
          <button type="button" role="tab" aria-selected={tab === 'explore'}
            className={tab === 'explore' ? 'on' : ''} onClick={() => setTab('explore')}>
            Explore
          </button>
          <button type="button" role="tab" aria-selected={tab === 'live'}
            className={tab === 'live' ? 'on' : ''} onClick={() => setTab('live')}>
            <i className="live-dot" aria-hidden="true" /> Live Deals
          </button>
        </div>
      </div>

      {tab === 'live' && (
        <p className="play-live-note">
          <Icon name="bolt" size={15} /> ShopKart Live Deals — today's biggest discounts, presented as deal shows by brand stores.
        </p>
      )}

      <div className="play-live-rail" aria-label="Live shows">
        {liveDeals.slice(0, 6).map((p) => (
          <button key={p.id} type="button" className="play-live-tile" onClick={() => setOpen({ p, live: true })}>
            <span className="play-live-img"><ProductImg p={p} loading="lazy" /><em>LIVE</em></span>
            <small>{p.brand} Live</small>
          </button>
        ))}
      </div>
      <h2 className="play-videos-head">Videos for you</h2>
      {loadingProducts && !products.length ? (
        <p className="play-empty">Loading deal shows…</p>
      ) : (
        <div className="play-grid">
          {items.map((p, i) => {
            const wished = inWishlist(p.id);
            const live = tab === 'live';
            return (
              <article key={p.id} className="play-card">
                <button type="button" className="play-card-main"
                  onClick={() => setOpen({ p, live })}
                  aria-label={`Watch ${p.name} deal show`}>
                  <span className="play-card-img">
                    <ProductImg p={p} loading="lazy" className="kenburns" style={{ animationDelay: `${(i % 5) * 0.7}s` }} />
                  </span>
                  <span className="play-card-shade" aria-hidden="true" />
                  <span className="play-card-top">
                    {live
                      ? <span className="live-badge"><i /> LIVE</span>
                      : <span className="play-show-badge"><Icon name="play" size={11} filled /> Deal Show</span>}
                    <span className="play-views"><Icon name="eye" size={13} /> {viewsLabel(p)}</span>
                  </span>
                  <span className="play-card-play" aria-hidden="true"><Icon name="play" size={20} filled /></span>
                  <span className="play-card-bottom">
                    <span className="play-creator"><Icon name="store" size={12} /> {i % 3 === 0 ? 'ShopKart Official' : `${p.brand} Store`}</span>
                    <span className="play-card-name">{p.name}</span>
                    <span className="play-card-price">
                      {formatINR(p.price)}
                      {p.mrp > p.price && <s>{formatINR(p.mrp)}</s>}
                      {discountPct(p) > 0 && <em>{discountPct(p)}% off</em>}
                    </span>
                  </span>
                </button>
                <button type="button" className={`play-like${wished ? ' on' : ''}`}
                  aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
                  onClick={() => toggleWishlist(p.id)}>
                  <Icon name="heart" size={18} filled={wished} />
                  <small>{likesLabel(p)}</small>
                </button>
              </article>
            );
          })}
        </div>
      )}

      <p className="play-foot">
        Looking for something specific? <Link to="/products">Browse all products</Link> or{' '}
        <Link to="/categories">explore categories</Link>.
      </p>

      {open && <PlayerModal p={open.p} live={open.live} onClose={() => setOpen(null)} />}
    </main>
  );
}
