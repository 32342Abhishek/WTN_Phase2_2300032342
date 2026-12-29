import React, { useEffect, useRef, useState } from 'react';
import { extraViews } from '../data/catalog.js';
import { Icon, imgFallback } from './ui.jsx';

// All-angles product gallery: Front / Back / Left Side / Right Side /
// Top-Detail / 360° drag preview / Key Highlights (always the last slide).
// Angle slides use the real product photo with honest perspective, mirror,
// crop and shading transforms (plus a real second angle photo where one is
// bundled), so every product — including admin-added ones with a single
// image — can be viewed from all sides. The final slide is a clean
// infographic: the product photo with only its 4-6 most important points
// annotated by arrow callouts. Full specifications stay in the table
// below the gallery on the product page, never on the image.
const norm = (a) => ((a % 360) + 360) % 360;
const sideLabel = (a) => {
  const x = norm(a);
  if (x < 45 || x >= 315) return 'Front';
  if (x < 135) return 'Right side';
  if (x < 225) return 'Back';
  return 'Left side';
};

// Pick only the most important points for the annotated image.
function topHighlights(product, specs) {
  const p = product;
  let items;
  if (p.express) {
    items = [
      { icon: 'sparkles', label: 'Freshness', value: `${p.freshness}/100 fresh` },
      { icon: 'clock', label: 'Harvest / Packed', value: p.harvest },
      { icon: 'box', label: 'Pack size', value: p.unit },
      ...(p.highlights || []).slice(0, 2).map((h) => ({ icon: 'checkCircle', label: 'Quality', value: h })),
      { icon: 'bolt', label: 'Delivery', value: 'Express in minutes' },
    ];
  } else if (specs.keyFeatures && specs.keyFeatures.length) {
    items = specs.keyFeatures.slice(0, 6).map((f) => ({
      icon: f.icon || 'checkCircle',
      label: f.label === 'Feature' ? 'Highlight' : f.label,
      value: f.value,
    }));
  } else {
    items = (p.highlights || []).slice(0, 6).map((h) => ({ icon: 'checkCircle', label: 'Highlight', value: h }));
  }
  // Dedupe + keep values short enough for a callout label.
  const seen = new Set();
  return items.filter((f) => {
    const k = `${f.label}|${f.value}`.toLowerCase();
    if (!f.value || seen.has(k)) return false;
    seen.add(k); return true;
  }).slice(0, 6).map((f) => {
    // Callout labels stay short: first clause only, hard cap.
    let v = String(f.value).replace(/\s*\([^)]*\)/g, '').trim();
    if (v.length > 27) v = v.split(',')[0].trim();
    if (v.length > 27) v = `${v.slice(0, 25).trim()}…`;
    const label = { 'Water resistance': 'Waterproof', 'Harvest / Packed': 'Harvested' }[f.label] || f.label;
    return { ...f, label, value: v };
  });
}

// Sensible anchor point on the product for each kind of feature
// (percent of the slide), so arrows point at the relevant part.
function anchorFor(f, i) {
  const t = `${f.icon} ${f.label}`.toLowerCase();
  const rules = [
    [/freshness/, [50, 32]],
    [/harvest/, [42, 66]],
    [/pack size/, [58, 74]],
    [/delivery/, [50, 84]],
    [/quality/, [45, 48]],
    [/camera|mic|sound|audio/, [57, 20]],
    [/monitor|display|screen|tv/, [50, 26]],
    [/cpu|chip|processor|performance/, [50, 47]],
    [/battery|playtime|charge/, [50, 73]],
    [/droplet|water|freshness/, [57, 38]],
    [/outsole|sole|grip/, [52, 82]],
    [/shirt|fabric|upper|print|willow/, [45, 34]],
    [/cushion|midsole/, [50, 64]],
    [/ruler|size|length|thickness|dimensions/, [58, 76]],
    [/layers|storage|pack|capacity|set|slots|pages/, [43, 60]],
    [/activity|health|support|cushion|training|profile/, [50, 56]],
    [/shield|protection|warranty|tested/, [59, 44]],
    [/wifi|bluetooth|smart|calling|phone/, [60, 30]],
    [/bolt|power|motor|gaming|delivery/, [56, 60]],
    [/book|author|genre/, [50, 40]],
    [/clock|harvest|packed|wear|use/, [44, 68]],
    [/box|quantity|unit/, [50, 62]],
    [/sparkles|active|finish|material|coating/, [42, 32]],
    [/star|bestseller|rating/, [55, 28]],
    [/home|gift|cash|refresh|care|check|quality|highlight/, [46, 50]],
  ];
  const hit = rules.find(([re]) => re.test(t));
  const [x, y] = hit ? hit[1] : [50, 30 + i * 9];
  // Small jitter so two arrows never land on the exact same dot.
  return [x + ((i % 3) - 1) * 3, Math.min(84, Math.max(16, y + (i % 2) * 4 - 2))];
}

export function HighlightCallouts({ product, specs }) {
  const p = product;
  const items = topHighlights(p, specs)
    .map((f, i) => ({ ...f, anchor: anchorFor(f, i) }))
    .sort((a, b) => a.anchor[1] - b.anchor[1]);
  // Assign each callout to the free left/right slot nearest its anchor
  // height, so leader lines stay short and rarely cross.
  const slotTops = items.length <= 4 ? [30, 70] : [24, 52, 80];
  const free = slotTops.flatMap((top) => [{ side: 'left', top }, { side: 'right', top }]);
  const placed = items.map((f) => {
    let best = 0;
    free.forEach((slot, i) => {
      if (Math.abs(slot.top - f.anchor[1]) < Math.abs(free[best].top - f.anchor[1])) best = i;
    });
    const [slot] = free.splice(best, 1);
    return { ...f, ...slot };
  });
  return (
    <div className="callout-slide" role="img"
      aria-label={`${p.name} key highlights: ${items.map((f) => `${f.label} ${f.value}`).join(', ')}`}>
      <img className="callout-img" src={p.image} alt="" draggable="false" onError={imgFallback(p.image)} />
      <svg className="callout-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <marker id="callout-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="var(--brand)" />
          </marker>
        </defs>
        {placed.map((f, i) => {
          const x1 = f.side === 'left' ? 26.5 : 73.5;
          const y1 = f.top;
          const [x2, y2] = f.anchor;
          const mx = f.side === 'left' ? Math.min(x2 - 4, 34) : Math.max(x2 + 4, 66);
          return (
            <g key={i}>
              <path d={`M${x1},${y1} L${mx},${y1} L${x2},${y2}`} fill="none"
                stroke="var(--brand)" strokeWidth="0.45" markerEnd="url(#callout-arrow)" />
              <circle cx={x2} cy={y2} r="1.15" fill="#fff" stroke="var(--brand)" strokeWidth="0.55" />
            </g>
          );
        })}
      </svg>
      {placed.map((f, i) => (
        <div key={i} className={`callout callout-${f.side}`} style={{ top: `${f.top}%` }}>
          <span className="callout-icon"><Icon name={f.icon} size={15} /></span>
          <span className="callout-text"><small>{f.label}</small><b>{f.value}</b></span>
        </div>
      ))}
      <p className="callout-foot">Full specifications are listed below this gallery.</p>
    </div>
  );
}

// Backwards-compatible alias (older imports); renders the highlights
// infographic, not a full specification sheet.
export const SpecSheet = HighlightCallouts;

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
    { key: 'highlights', label: 'Key Highlights', short: 'Highlights', src: null, cls: 'angle-highlights' },
  ];
  // Deep-link support: /product/1?view=highlights (specs kept as alias)
  const initialView = () => {
    const raw = new URLSearchParams(window.location.search).get('view');
    const v = raw === 'specs' ? 'highlights' : raw;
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
  const isSpecs = slide.key === 'highlights';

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
            className={`${i === index ? 'on' : ''}${s.key === 'highlights' ? ' thumb-specs' : ''}`}
            onClick={() => select(i)}>
            {s.key === 'highlights' ? (
              <span className="thumb-callout" aria-hidden="true">
                <img src={p.image} alt="" draggable="false" onError={imgFallback(p.image)} />
                <i className="tc-dot tc-a" /><i className="tc-dot tc-b" /><i className="tc-dot tc-c" />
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
              : isSpecs ? <><Icon name="sparkles" size={13} /> Key highlights</>
              : <><Icon name="eye" size={13} /> {slide.label} view</>}
          </span>
          <span className="pgallery-counter">{index + 1} / {slides.length}</span>

          {isSpecs ? (
            <HighlightCallouts product={p} specs={specs} />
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
            <Icon name="sparkles" size={14} /> Key Highlights
          </button>
        </div>
        <p className="pgallery-note">See the product from every angle — Front, Back, Left, Right, Top / Detail and 360°. The last image shows the key highlights with arrows — full specifications are in the table below.</p>
      </div>
    </div>
  );
}
