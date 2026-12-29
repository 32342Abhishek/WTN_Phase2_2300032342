import React, { useEffect, useRef, useState } from 'react';
import { extraViews } from '../data/catalog.js';
import { Icon, imgFallback } from './ui.jsx';

// All-angles product gallery: Front / Back / Left Side / Right Side /
// Top-Detail / 360° drag preview / Specifications (always the last slide).
// Angle slides use the real product photo with honest perspective, mirror,
// crop and shading transforms (plus a real second angle photo where one is
// bundled), so every product — including admin-added ones with a single
// image — can be viewed from all sides. The final slide is a designed
// specification sheet: brand header band, key-feature tiles and grouped
// specification rows.
const norm = (a) => ((a % 360) + 360) % 360;
const sideLabel = (a) => {
  const x = norm(a);
  if (x < 45 || x >= 315) return 'Front';
  if (x < 135) return 'Right side';
  if (x < 225) return 'Back';
  return 'Left side';
};

export function SpecSheet({ product, specs, compact = false }) {
  const p = product;
  return (
    <div className={`spec-sheet${compact ? ' compact' : ''}`}>
      <div className="spec-sheet-head">
        <div className="spec-sheet-brand">
          <span className="spec-sheet-logo">Shop<b>Kart</b></span>
          <span className="spec-sheet-tag">Specifications</span>
        </div>
        <h3>{p.name}</h3>
        <p>{p.brand} · {p.category}</p>
      </div>
      {specs.keyFeatures.length > 0 && (
        <div className="spec-tiles">
          {specs.keyFeatures.slice(0, 6).map((f, i) => (
            <div className="spec-tile" key={`${f.label}-${i}`}>
              <span className="spec-tile-icon"><Icon name={f.icon || 'checkCircle'} size={18} /></span>
              <small>{f.label}</small>
              <b>{f.value}</b>
            </div>
          ))}
        </div>
      )}
      <div className="spec-groups">
        {specs.groups.map((g) => (
          <div className="spec-group" key={g.title}>
            <h4>{g.title}</h4>
            <dl>
              {g.rows.map(([k, v]) => (
                <div className="spec-row" key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      <p className="spec-sheet-foot">Sold on ShopKart · 7-day easy returns · Secure payments · Doorstep delivery</p>
    </div>
  );
}

export default function ProductGallery({ product, specs, children }) {
  const p = product;
  const extra = extraViews[p.id] || {};
  const slides = [
    { key: 'front', label: 'Front', short: 'Front', src: p.image, cls: 'angle-front' },
    { key: 'back', label: 'Back', short: 'Back', src: p.image, cls: 'angle-back' },
    { key: 'left', label: 'Left Side', short: 'Left', src: extra.side || p.image, cls: 'angle-left' },
    { key: 'right', label: 'Right Side', short: 'Right', src: extra.side || p.image, cls: 'angle-right' },
    { key: 'detail', label: 'Top / Detail', short: 'Detail', src: p.image, cls: 'angle-detail' },
    { key: '360', label: '360° View', short: '360°', src: p.image, cls: 'angle-360' },
    { key: 'specs', label: 'Specifications', short: 'Specs', src: null, cls: 'angle-specs' },
  ];
  // Deep-link support: /product/1?view=specs (or front/back/left/right/detail/360)
  const initialView = () => {
    const v = new URLSearchParams(window.location.search).get('view');
    const i = slides.findIndex((s) => s.key === v);
    return i >= 0 ? i : 0;
  };
  const [index, setIndex] = useState(initialView);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const [angle, setAngle] = useState(0);
  const [auto, setAuto] = useState(false);
  const touch = useRef(null);
  const slide = slides[index];
  const is360 = slide.key === '360';
  const isSpecs = slide.key === 'specs';

  useEffect(() => { setIndex(initialView()); setZoom(false); setAngle(0); setAuto(false); }, [p.id]); // eslint-disable-line
  useEffect(() => {
    if (!auto || !is360) return undefined;
    let raf; let last = performance.now();
    const step = (t) => {
      const dt = Math.min(50, t - last); last = t;
      setAngle((a) => norm(a + dt * 0.05));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [auto, is360]);

  const go = (dir) => {
    setZoom(false); setAuto(false);
    setIndex((i) => (i + dir + slides.length) % slides.length);
  };
  const select = (i) => { setZoom(false); setAuto(false); setIndex(i); };

  const point = (e) => (e.touches ? e.touches[0] : e);
  const onDown = (e) => {
    const t = point(e);
    touch.current = { x: t.clientX, y: t.clientY, angle, moved: 0 };
    if (is360) setAuto(false);
  };
  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const t = point(e);
    setOrigin(`${Math.max(0, Math.min(100, ((t.clientX - rect.left) / rect.width) * 100))}% ${Math.max(0, Math.min(100, ((t.clientY - rect.top) / rect.height) * 100))}%`);
    if (!touch.current) return;
    const dx = t.clientX - touch.current.x;
    touch.current.moved = Math.max(touch.current.moved, Math.abs(dx));
    if (is360 && !zoom) setAngle(norm(touch.current.angle + dx * 0.6));
  };
  const onUp = (e) => {
    if (!touch.current) return;
    const t = point(e.changedTouches ? { touches: e.changedTouches } : e);
    const dx = t.clientX - touch.current.x;
    const dy = t.clientY - touch.current.y;
    const wasTap = touch.current.moved < 8;
    touch.current = null;
    if (!is360 && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) { go(dx < 0 ? 1 : -1); return; }
    if (wasTap && e.type === 'touchend') setZoom((z) => !z);
  };

  const a = norm(angle);
  const rad = (a * Math.PI) / 180;
  const rotStyle = {
    transform: `perspective(900px) rotateY(${Math.sin(rad) * 22}deg) scaleX(${0.82 + 0.18 * Math.abs(Math.cos(rad))})${a >= 90 && a < 270 ? ' scaleX(-1)' : ''}`,
    filter: `brightness(${1 - 0.14 * Math.abs(Math.sin(rad))})`,
  };

  return (
    <div className="pgallery-wrap">
      <div className="thumbs pgallery-thumbs" role="tablist" aria-label="Product views">
        {slides.map((s, i) => (
          <button type="button" key={s.key} role="tab" aria-selected={i === index}
            aria-label={`${s.label} view`} title={s.label}
            className={`${i === index ? 'on' : ''}${s.key === 'specs' ? ' thumb-specs' : ''}`}
            onClick={() => select(i)}>
            {s.key === 'specs' ? (
              <span className="thumb-sheet" aria-hidden="true">
                <i className="thumb-sheet-head" /><i /><i /><i /><i className="short" />
              </span>
            ) : (
              <img src={s.src} alt="" draggable="false" onError={imgFallback(p.image)}
                className={`thumb-img ${s.cls}`} />
            )}
            <span>{s.short}</span>
          </button>
        ))}
      </div>

      <div className="pgallery-viewer">
        <div className={`pgallery ${zoom ? 'zoomed' : ''} ${isSpecs ? 'is-specs' : ''}`}
          tabIndex="0" role="region"
          aria-label={`${p.name} gallery. ${slide.label}, image ${index + 1} of ${slides.length}. Use arrow keys to change view.`}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
            if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
          }}
          onMouseEnter={() => { if (!isSpecs && !is360 && window.matchMedia('(hover: hover)').matches) setZoom(true); }}
          onMouseDown={onDown} onMouseMove={onMove} onMouseUp={onUp}
          onMouseLeave={() => { touch.current = null; setZoom(false); }}
          onTouchStart={onDown} onTouchMove={onMove} onTouchEnd={onUp}>
          {children}
          <span className="pgallery-chip">
            {is360 ? <><Icon name="rotate" size={13} /> 360° drag preview · {Math.round(a)}° {sideLabel(a)}</>
              : isSpecs ? <><Icon name="list" size={13} /> Full specifications</>
              : <><Icon name="eye" size={13} /> {slide.label} view</>}
          </span>
          <span className="pgallery-counter">{index + 1} / {slides.length}</span>

          {isSpecs ? (
            <div className="pgallery-specscroll">
              <SpecSheet product={p} specs={specs} compact />
            </div>
          ) : (
            <>
              <div className="pgallery-stage" style={{ transform: `scale(${zoom ? 1.9 : 1})`, transformOrigin: origin }}>
                <img src={slide.src} alt={`${p.name} — ${slide.label.toLowerCase()} view`} draggable="false"
                  onError={imgFallback(p.image)}
                  className={`pgallery-img ${is360 ? '' : slide.cls}`}
                  style={is360 ? rotStyle : undefined} />
                {(slide.key === 'back' || is360) && (
                  <div className="pgallery-shade" style={{ opacity: is360 ? 0.16 * Math.abs(Math.sin(rad)) : 0.35 }} />
                )}
              </div>
              <div className="pgallery-shadow" />
              <span className="pgallery-hint">
                {is360 ? 'Drag to rotate 360° · swipe thumbnails for angles'
                  : zoom ? 'Move to pan · tap or move away to zoom out'
                  : 'Hover or tap to zoom · swipe for all angles'}
              </span>
            </>
          )}

          {!isSpecs && <button type="button" className="pgallery-arrow prev" aria-label="Previous view"
            onClick={(e) => { e.stopPropagation(); go(-1); }}
            onMouseDown={(e) => e.stopPropagation()} onTouchStart={(e) => e.stopPropagation()}>
            <Icon name="chevronLeft" size={22} />
          </button>}
          {!isSpecs && <button type="button" className="pgallery-arrow next" aria-label="Next view"
            onClick={(e) => { e.stopPropagation(); go(1); }}
            onMouseDown={(e) => e.stopPropagation()} onTouchStart={(e) => e.stopPropagation()}>
            <Icon name="chevronRight" size={22} />
          </button>}
        </div>
      </div>

      <div className="pgallery-under">
        <div className="pgallery-bar">
          <span className="pgallery-label" aria-live="polite"><b>{slide.label}</b> · {index + 1} of {slides.length}</span>
          {is360 && (
            <button type="button" className="btn btn-small" onClick={() => setAuto((v) => !v)}>
              <Icon name={auto ? 'pause' : 'play'} size={14} filled /> {auto ? 'Pause' : 'Auto-rotate'}
            </button>
          )}
          {!isSpecs && (
            <button type="button" className="btn btn-small" onClick={() => setZoom((z) => !z)}>
              <Icon name="search" size={14} /> {zoom ? 'Zoom out' : 'Zoom'}
            </button>
          )}
          <button type="button" className="btn btn-small pgallery-specs-btn" onClick={() => select(slides.length - 1)}>
            <Icon name="list" size={14} /> Specifications
          </button>
        </div>
        <p className="pgallery-note">See the product from every angle — Front, Back, Left, Right, Top / Detail and 360°. The last image has the full specifications.</p>
      </div>
    </div>
  );
}
