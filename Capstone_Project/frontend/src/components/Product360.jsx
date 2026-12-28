import React, { useCallback, useEffect, useRef, useState } from 'react';
import { buildViews } from '../data/catalog.js';
import { Icon } from './ui.jsx';

// 360° product viewer. Honest simulation: we have 1-3 real photos per
// product (front + optional side/detail), so rotation crossfades between
// those views while CSS 3D rotateY / scaleX / shading / floor-shadow vary
// with the angle to feel like turning the product. Drag, auto-rotate,
// zoom-with-pan and Front/Side/Back/Detail thumbnails all work for every
// product, including admin-added ones with a single imageUrl.
const norm = (a) => ((a % 360) + 360) % 360;
export const sideLabel = (a) => {
  const x = norm(a);
  if (x < 45 || x >= 315) return 'Front';
  if (x < 135) return 'Right side';
  if (x < 225) return 'Back';
  return 'Left side';
};

export default function Product360({ product, children }) {
  const p = product;
  const views = (p.views && p.views.length === 4) ? p.views
    : buildViews({ id: p.id, image: p.image, category: p.category });
  const [front, side, back, detail] = views;
  // Rotation ring: front -> right side -> back -> left side (mirrored side)
  const ring = [
    { ...front, key: 0 },
    { ...side, key: 90 },
    { ...back, key: 180 },
    { ...side, key: 270, flip: true },
    { ...front, key: 360 },
  ];
  const [angle, setAngle] = useState(0);
  const [auto, setAuto] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [detailMode, setDetailMode] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const drag = useRef(null);
  const vel = useRef(0);
  const raf = useRef(null);
  const angleRef = useRef(0);
  angleRef.current = angle;

  const stopAnim = () => { if (raf.current) cancelAnimationFrame(raf.current); raf.current = null; };
  useEffect(() => () => stopAnim(), []);
  useEffect(() => { setAngle(0); setZoom(false); setDetailMode(false); setAuto(false); }, [p.id]);

  // Auto-rotate
  useEffect(() => {
    if (!auto) return undefined;
    let last = performance.now(); let id;
    const step = (t) => {
      const dt = Math.min(50, t - last); last = t;
      setAngle((a) => norm(a + dt * 0.045)); // ~45°/s
      id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [auto]);

  const animateTo = useCallback((target) => {
    stopAnim(); setAuto(false);
    const from = angleRef.current;
    let delta = norm(target - from);
    if (delta > 180) delta -= 360; // shortest path
    const start = performance.now(); const dur = Math.max(250, Math.abs(delta) * 3.2);
    const step = (t) => {
      const k = Math.min(1, (t - start) / dur);
      const ease = 1 - Math.pow(1 - k, 3);
      setAngle(norm(from + delta * ease));
      if (k < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, []);

  const inertia = useCallback(() => {
    stopAnim();
    const step = () => {
      vel.current *= 0.94;
      if (Math.abs(vel.current) < 0.02) return;
      setAngle((a) => norm(a + vel.current));
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, []);

  const onDown = (e) => {
    stopAnim(); setAuto(false); setDetailMode(false);
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    drag.current = { x, angle: angleRef.current, moved: 0, lastX: x, lastT: performance.now() };
  };
  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    setOrigin(`${Math.max(0, Math.min(100, ((cx - rect.left) / rect.width) * 100))}% ${Math.max(0, Math.min(100, ((cy - rect.top) / rect.height) * 100))}%`);
    if (!drag.current) return;
    const dx = cx - drag.current.x;
    drag.current.moved = Math.max(drag.current.moved, Math.abs(dx));
    const now = performance.now();
    vel.current = ((cx - drag.current.lastX) / Math.max(1, now - drag.current.lastT)) * 16 * 0.55;
    drag.current.lastX = cx; drag.current.lastT = now;
    if (!zoom) setAngle(norm(drag.current.angle + dx * 0.55)); // ~650px = full turn
  };
  const onUp = () => {
    if (!drag.current) return;
    const wasClick = drag.current.moved < 6;
    drag.current = null;
    if (wasClick) setZoom((z) => !z); // click toggles zoom, drag rotates
    else if (!zoom) inertia();
  };

  const imgErr = (e) => {
    const el = e.currentTarget;
    if (el.dataset.stage === 'main') { el.dataset.stage = 'svg'; el.src = `/products/p${/^\d+$/.test(String(p.id)) ? p.id : 1}.svg`; }
    else if (!el.dataset.stage) { el.dataset.stage = 'main'; el.src = p.image; }
  };

  const a = norm(angle);
  const rad = (a * Math.PI) / 180;
  const scaleX = 0.84 + 0.16 * Math.abs(Math.cos(rad));
  const rotateY = Math.sin(rad) * 16;
  const shade = 0.16 * Math.abs(Math.sin(rad));
  // Crossfade weights between neighbouring ring views
  const seg = Math.min(3, Math.floor(a / 90));
  const frac = (a - seg * 90) / 90;
  const weights = ring.map((_, i) => (i === seg ? 1 - frac : i === seg + 1 ? frac : 0));

  const thumb = (view, label, action) => (
    <button type="button" key={label} aria-label={`${label} view`}
      className={(detailMode ? label === 'Detail' : !detailMode && sideLabel(a) === label.replace('Side', 'Right side')) ? 'on' : ''}
      onClick={action}>
      <img src={view.src} alt={`${p.name} ${label.toLowerCase()} view`} onError={imgErr}
        style={view.flip ? { transform: 'scaleX(-1)' } : undefined} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="p360-wrap">
      <div className="thumbs p360-thumbs">
        {thumb(front, 'Front', () => { setDetailMode(false); setZoom(false); animateTo(0); })}
        {thumb(side, 'Side', () => { setDetailMode(false); setZoom(false); animateTo(90); })}
        {thumb(back, 'Back', () => { setDetailMode(false); setZoom(false); animateTo(180); })}
        {thumb(detail, 'Detail', () => { setAuto(false); setDetailMode(true); })}
      </div>
      <div className="p360-main">
      <div className={`p360 ${zoom ? 'zoomed' : ''}`} role="slider" aria-label="360 degree product view. Drag to rotate."
        aria-valuemin="0" aria-valuemax="360" aria-valuenow={Math.round(a)} tabIndex="0"
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') { setDetailMode(false); animateTo(a + 45); }
          if (e.key === 'ArrowLeft') { setDetailMode(false); animateTo(a - 45); }
        }}
        onMouseDown={onDown} onMouseMove={onMove} onMouseUp={onUp} onMouseLeave={() => { drag.current = null; }}
        onTouchStart={onDown} onTouchMove={onMove} onTouchEnd={onUp}>
        {children}
        <span className="p360-badge"><Icon name="rotate" size={13} /> 360° view</span>
        <div className="p360-stage" style={{ transform: `scale(${zoom || detailMode ? 1.9 : 1})`, transformOrigin: origin }}>
          <div className="p360-rotor" style={{ transform: `perspective(900px) rotateY(${rotateY}deg) scaleX(${detailMode ? 1 : scaleX})` }}>
            {detailMode ? (
              <img className="p360-img" src={detail.src} alt={`${p.name} detail view`} draggable="false" onError={imgErr}
                style={detail.crop ? { objectPosition: '50% 35%', transform: 'scale(1.35)' } : undefined} />
            ) : ring.map((v, i) => weights[i] > 0.01 && (
              <img key={v.key} className="p360-img" src={v.src} alt={i === 0 ? p.name : ''} draggable="false" onError={imgErr}
                style={{
                  opacity: weights[i],
                  transform: `${v.flip ? 'scaleX(-1) ' : ''}${v.crop === 'side' ? 'scale(1.25)' : ''}`,
                  objectPosition: v.crop === 'side' ? '75% 50%' : '50% 50%',
                  filter: v.shade ? 'brightness(.82) saturate(.9)' : undefined,
                }} />
            ))}
            <div className="p360-shade" style={{ opacity: detailMode ? 0 : shade,
              background: `linear-gradient(${a < 180 ? 90 : 270}deg, rgba(0,0,0,.55), transparent 55%, rgba(255,255,255,.35))` }} />
          </div>
        </div>
        <div className="p360-shadow" style={{ width: `${46 + 26 * Math.abs(Math.cos(rad))}%`, opacity: 0.28 + 0.14 * Math.abs(Math.cos(rad)) }} />
        <span className="p360-hint">{zoom ? 'Move to pan · click to zoom out' : 'Drag to rotate 360° · click to zoom'}</span>
      </div>

      <div className="p360-controls">
        <button type="button" className="btn btn-small" onClick={() => { setDetailMode(false); setAuto((v) => !v); }}>
          <Icon name={auto ? 'pause' : 'play'} size={14} filled /> {auto ? 'Pause' : 'Auto-rotate'}
        </button>
        <span className="p360-angle" aria-live="polite">
          <b>{detailMode ? 'Detail' : `${Math.round(a)}°`}</b> · {detailMode ? 'Close-up view' : sideLabel(a)}
        </span>
        <button type="button" className="btn btn-small" onClick={() => setZoom((z) => !z)}>
          <Icon name="search" size={14} /> {zoom ? 'Zoom out' : 'Zoom'}
        </button>
      </div>
      <input className="p360-range" type="range" min="0" max="360" value={Math.round(a)} aria-label="Rotation angle"
        onChange={(e) => { stopAnim(); setAuto(false); setDetailMode(false); setAngle(+e.target.value); }} />
      </div>
      <p className="p360-note">360° preview simulated from product photos — drag to see front, sides &amp; back.</p>
    </div>
  );
}
