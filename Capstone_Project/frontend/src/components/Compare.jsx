import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { Icon, ProductImg, registerCompareButton } from './ui.jsx';
import { formatINR } from '../data/catalog.js';

// Compare list lives in localStorage (max 4) and syncs across cards,
// the tray and the /compare page through a window event.
const KEY = 'sk_compare';
export const loadCompare = () => {
  try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.slice(0, 4) : []; }
  catch { return []; }
};
export function setCompare(ids) {
  try { localStorage.setItem(KEY, JSON.stringify(ids.slice(0, 4))); } catch { /* storage unavailable */ }
  window.dispatchEvent(new CustomEvent('sk-compare'));
}
export function useCompare() {
  const [ids, setIds] = useState(loadCompare);
  useEffect(() => {
    const sync = () => setIds(loadCompare());
    window.addEventListener('sk-compare', sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener('sk-compare', sync); window.removeEventListener('storage', sync); };
  }, []);
  return ids;
}

export function CompareButton({ p, className = '' }) {
  const ids = useCompare();
  const { toast, isAdmin } = useStore();
  if (isAdmin) return null;
  const active = ids.map(String).includes(String(p.id));
  const toggle = (e) => {
    e.preventDefault(); e.stopPropagation();
    if (active) { setCompare(ids.filter((i) => String(i) !== String(p.id))); toast('Removed from compare', 'info'); }
    else if (ids.length >= 4) toast('Compare holds up to 4 products — remove one first', 'info');
    else { setCompare([...ids, p.id]); toast('Added to compare — tap Compare below to see them side by side'); }
  };
  return (
    <button type="button" className={`compare-btn ${active ? 'on' : ''} ${className}`}
      onClick={toggle} aria-pressed={active}
      aria-label={active ? `Remove ${p.name} from compare` : `Add ${p.name} to compare`}>
      <Icon name="layers" size={15} /> {active ? 'Comparing' : 'Compare'}
    </button>
  );
}

registerCompareButton(CompareButton);

export function CompareTray() {
  const ids = useCompare();
  const { productById, isAdmin } = useStore();
  if (isAdmin) return null;
  const { pathname } = useLocation();
  const items = ids.map(productById).filter(Boolean);
  if (!items.length || pathname === '/compare') return null;
  return (
    <div className="compare-tray" role="region" aria-label="Products selected for comparison">
      <div className="compare-tray-items">
        {items.map((p) => (
          <span key={p.id} className="compare-tray-item" title={p.name}>
            <ProductImg p={p} />
            <span><b>{p.brand}</b><small>{formatINR(p.price)}</small></span>
            <button type="button" aria-label={`Remove ${p.name} from compare`}
              onClick={() => setCompare(ids.filter((i) => String(i) !== String(p.id)))}>
              <Icon name="x" size={13} />
            </button>
          </span>
        ))}
        {items.length < 2 && <span className="compare-tray-hint">Add one more product to compare</span>}
      </div>
      <div className="compare-tray-actions">
        <button type="button" className="link" onClick={() => setCompare([])}>Clear</button>
        <Link className="btn btn-primary" to="/compare">Compare ({items.length})</Link>
      </div>
    </div>
  );
}
