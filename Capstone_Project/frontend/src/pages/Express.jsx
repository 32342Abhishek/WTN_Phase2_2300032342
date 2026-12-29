import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { EmptyState, Icon, ProductImg, RatingPill } from '../components/ui.jsx';
import { discountPct, formatINR } from '../data/catalog.js';
import {
  expressById, expressCatalog, expressCategories, expressCategoryBySlug,
  expressSlots, FREE_EXPRESS_ABOVE, recipes,
} from '../data/express.js';

/* ShopKart Express — quick delivery for grocery, vegetables, fruits, dairy
   and daily essentials, in ShopKart's own identity.
   Unique tools: Recipe-to-Cart, Smart Reorder, Freshness Meter with harvest
   time, Price-Lock tracker, Group Cart codes, Budget Basket builder and a
   carbon-saver Green Slot. All run on the existing cart + localStorage. */

const load = (k, fb) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };

export function FreshnessMeter({ p, compact = false }) {
  if (!p?.express) return null;
  const tone = p.freshness >= 95 ? 'fresh-high' : p.freshness >= 92 ? 'fresh-mid' : 'fresh-low';
  return (
    <span className={`fresh-meter ${tone}`} title={`Freshness ${p.freshness}/100 · ${p.harvest}`}>
      <span className="fresh-bar"><i style={{ width: `${p.freshness}%` }} /></span>
      <small>{p.freshness}% fresh{compact ? '' : ` · ${p.harvest}`}</small>
    </span>
  );
}

export function ExpressCard({ p }) {
  const { cart, addToCart, setQty, isAdmin } = useStore();
  const qty = cart.find((i) => String(i.id) === String(p.id))?.qty || 0;
  return (
    <article className="express-card">
      {discountPct(p) > 0 && <span className="express-off">{discountPct(p)}% OFF</span>}
      <Link to={`/product/${p.id}`} className="express-card-img"><ProductImg p={p} loading="lazy" /></Link>
      <div className="express-card-body">
        <small className="express-unit">{p.unit}</small>
        <Link to={`/product/${p.id}`} className="express-card-name" title={p.name}>{p.name}</Link>
        <FreshnessMeter p={p} compact />
        <div className="express-card-foot">
          <span className="express-price"><b>{formatINR(p.price)}</b>{p.mrp > p.price && <s>{formatINR(p.mrp)}</s>}</span>
          {isAdmin ? (
            <Link className="express-add admin-manage-btn" to={`/admin?tab=Inventory`}>Manage</Link>
          ) : qty === 0 ? (
            <button type="button" className="express-add" onClick={() => addToCart(p.id)}>ADD</button>
          ) : (
            <span className="express-stepper">
              <button type="button" aria-label="Decrease" onClick={() => setQty(p.id, qty - 1)}><Icon name="minus" size={14} /></button>
              <b>{qty}</b>
              <button type="button" aria-label="Increase" onClick={() => setQty(p.id, Math.min(10, qty + 1))}><Icon name="plus" size={14} /></button>
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export function ExpressStrip({ title = 'ShopKart Express', sub = 'Grocery, vegetables & daily needs in minutes' }) {
  const picks = expressCatalog.filter((p) => [1001, 2001, 4001, 4003, 3001, 2003, 1005, 5005].includes(p.id));
  return (
    <section className="section express-strip">
      <div className="express-strip-head">
        <div>
          <span className="express-kicker"><Icon name="bolt" size={14} filled /> Quick Delivery</span>
          <h2>{title}</h2>
          <p>{sub} · Free delivery above {formatINR(FREE_EXPRESS_ABOVE)}</p>
        </div>
        <Link className="btn btn-viewall" to="/express">Open Express</Link>
      </div>
      <div className="express-cat-row">
        {expressCategories.map((c) => (
          <Link key={c.slug} to={`/express/${c.slug}`} className="express-cat-chip" style={{ '--cat': c.color }}>
            <Icon name={c.icon} size={16} /> {c.name}
          </Link>
        ))}
      </div>
      <div className="express-grid express-grid-rail">
        {picks.map((p) => <ExpressCard key={p.id} p={p} />)}
      </div>
    </section>
  );
}

function FreeDeliveryBar() {
  const { cartDetailed } = useStore();
  const total = cartDetailed.filter((i) => i.product.express)
    .reduce((s, i) => s + i.product.price * i.qty, 0);
  const pct = Math.min(100, Math.round((total / FREE_EXPRESS_ABOVE) * 100));
  return (
    <div className="express-freebar">
      <span><Icon name="truck" size={17} /> {total >= FREE_EXPRESS_ABOVE
        ? 'You unlocked FREE Express delivery'
        : `Add ${formatINR(FREE_EXPRESS_ABOVE - total)} more for FREE Express delivery`}</span>
      <span className="express-freebar-track"><i style={{ width: `${pct}%` }} /></span>
      <Link to="/cart">View cart</Link>
    </div>
  );
}

export function SlotPicker({ value, onChange }) {
  return (
    <div className="slot-grid" role="radiogroup" aria-label="Delivery slot">
      {expressSlots.map((s) => (
        <button key={s.id} type="button" role="radio" aria-checked={value === s.id}
          className={`slot-card${value === s.id ? ' on' : ''}${s.green ? ' green' : ''}`}
          onClick={() => onChange(s.id)}>
          <Icon name={s.icon} size={19} />
          <span><b>{s.label}</b><small>{s.sub}</small></span>
          <em>{s.fee ? formatINR(s.fee) : 'Free'}</em>
        </button>
      ))}
    </div>
  );
}

function RecipeToCart() {
  const { addToCart, toast } = useStore();
  const addRecipe = (r) => {
    r.items.forEach(([id, qty]) => addToCart(id, qty, true));
    toast(`${r.name}: ${r.items.length} ingredients added to cart`);
  };
  return (
    <section className="section">
      <div className="section-head"><h2>Recipe-to-Cart<span className="sub">Pick a dish, we pack every ingredient</span></h2></div>
      <div className="recipe-grid">
        {recipes.map((r) => {
          const total = r.items.reduce((s, [id, qty]) => s + (expressById[id]?.price || 0) * qty, 0);
          return (
            <article key={r.id} className="recipe-card" style={{ '--cat': r.color }}>
              <ProductImg src={r.image} alt={r.name} loading="lazy" />
              <div className="recipe-body">
                <h3>{r.name}</h3>
                <p className="muted small"><Icon name="clock" size={13} /> {r.time} · Serves {r.serves} · {r.items.length} ingredients</p>
                <p className="small">{r.note}</p>
                <div className="recipe-items">
                  {r.items.map(([id, qty]) => (
                    <Link key={id} to={`/product/${id}`}>{expressById[id]?.name}{qty > 1 ? ` ×${qty}` : ''}</Link>
                  ))}
                </div>
                <div className="recipe-foot">
                  <b>{formatINR(total)}</b>
                  <button type="button" className="express-add" onClick={() => addRecipe(r)}>Add all to cart</button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function SmartTools() {
  const { addToCart, cartDetailed, myOrders, productById, toast } = useStore();
  const [budget, setBudget] = useState(499);
  const [groupCode, setGroupCode] = useState(() => load('sk_group_cart', ''));
  const [joinCode, setJoinCode] = useState('');
  const [locked, setLocked] = useState(() => load('sk_price_locks', []));

  const frequent = useMemo(() => {
    const counts = {};
    (myOrders || []).forEach((o) => (o.items || []).forEach((i) => {
      if (expressById[String(i.id)]) counts[i.id] = (counts[i.id] || 0) + (i.qty || 1);
    }));
    const fromOrders = Object.entries(counts).sort((a, b) => b[1] - a[1])
      .map(([id]) => expressById[id]).filter(Boolean);
    const essentials = [4001, 4004, 2001, 1001, 4005].map((id) => expressById[id]);
    return [...fromOrders, ...essentials.filter((p) => !fromOrders.includes(p))].slice(0, 5);
  }, [myOrders]);

  const basket = useMemo(() => {
    const pool = [...expressCatalog].sort((a, b) => b.rating - a.rating || a.price - b.price);
    const picks = []; let spent = 0;
    const seenCats = new Set();
    for (const p of pool) {
      if (spent + p.price <= budget && (seenCats.size < 5 ? !seenCats.has(p.expressSlug) : true)) {
        picks.push(p); spent += p.price; seenCats.add(p.expressSlug);
      }
      if (picks.length >= 8) break;
    }
    return { picks, spent };
  }, [budget]);

  const makeGroup = () => {
    const items = cartDetailed.filter((i) => i.product.express)
      .map((i) => `${i.product.id}x${i.qty}`).join('-');
    if (!items) { toast('Add Express items to your cart first, then create a group code', 'info'); return; }
    const code = `SK-${btoa(items).replace(/[^A-Z0-9]/gi, '').slice(0, 10).toUpperCase()}`;
    save('sk_group_cart', code); save(`sk_group_${code}`, items); setGroupCode(code);
    toast('Group Cart code created — share it with family');
  };
  const joinGroup = () => {
    const code = joinCode.trim().toUpperCase();
    const items = load(`sk_group_${code}`, '');
    if (!items) { toast('That group code was not found on this device', 'error'); return; }
    items.split('-').forEach((part) => {
      const [id, qty] = part.split('x');
      if (expressById[id]) addToCart(Number(id), Number(qty) || 1, true);
    });
    toast('Group basket added to your cart');
  };
  const toggleLock = (p) => {
    const next = locked.includes(p.id) ? locked.filter((x) => x !== p.id) : [...locked, p.id];
    setLocked(next); save('sk_price_locks', next);
    toast(locked.includes(p.id) ? 'Price lock removed' : `Price locked at ${formatINR(p.price)} for 7 days`);
  };

  return (
    <section className="section">
      <div className="section-head"><h2>Smart Express Tools<span className="sub">Only on ShopKart</span></h2></div>
      <div className="smart-grid">
        <article className="smart-card">
          <h3><Icon name="refresh" size={18} /> Smart Reorder</h3>
          <p className="muted small">Your frequent essentials, one tap to repeat.</p>
          <ul className="smart-list">
            {frequent.map((p) => (
              <li key={p.id}><Link to={`/product/${p.id}`}>{p.name}</Link><b>{formatINR(p.price)}</b></li>
            ))}
          </ul>
          <button type="button" className="btn btn-primary btn-small"
            onClick={() => { frequent.forEach((p) => addToCart(p.id, 1, true)); toast('Weekly essentials added to cart'); }}>
            Reorder all {frequent.length}
          </button>
        </article>

        <article className="smart-card">
          <h3><Icon name="wallet" size={18} /> Budget Basket Builder</h3>
          <p className="muted small">Set a budget, get a balanced essentials basket.</p>
          <div className="budget-row">
            {[299, 499, 799, 1199].map((b) => (
              <button key={b} type="button" className={budget === b ? 'chip on' : 'chip'}
                onClick={() => setBudget(b)}>{formatINR(b)}</button>
            ))}
          </div>
          <ul className="smart-list">
            {basket.picks.map((p) => (
              <li key={p.id}><Link to={`/product/${p.id}`}>{p.name}</Link><b>{formatINR(p.price)}</b></li>
            ))}
          </ul>
          <p className="small">Basket total <b>{formatINR(basket.spent)}</b> of {formatINR(budget)}</p>
          <button type="button" className="btn btn-primary btn-small"
            onClick={() => { basket.picks.forEach((p) => addToCart(p.id, 1, true)); toast('Budget basket added to cart'); }}>
            Add basket to cart
          </button>
        </article>

        <article className="smart-card">
          <h3><Icon name="users" size={18} /> Group Cart</h3>
          <p className="muted small">Build one family basket together with a shareable code.</p>
          {groupCode && <p className="group-code">{groupCode}</p>}
          <div className="row-center">
            <button type="button" className="btn btn-small" onClick={makeGroup}>Create code from my cart</button>
          </div>
          <div className="coupon-row">
            <input value={joinCode} onChange={(e) => setJoinCode(e.target.value)} placeholder="Enter group code" />
            <button type="button" className="btn btn-small btn-primary" onClick={joinGroup}>Join</button>
          </div>
          <small className="muted">Codes are saved on this device for your household.</small>
        </article>

        <article className="smart-card">
          <h3><Icon name="lock" size={18} /> Price-Lock Guarantee</h3>
          <p className="muted small">Lock today&apos;s price on staples for 7 days. If it rises, you still pay the locked price.</p>
          <ul className="smart-list">
            {[3001, 3002, 3004, 4001].map((id) => {
              const p = expressById[id];
              return (
                <li key={id}>
                  <Link to={`/product/${id}`}>{p.name}</Link>
                  <span className="lock-cell"><b>{formatINR(p.price)}</b>
                    <button type="button" className={locked.includes(id) ? 'chip on' : 'chip'}
                      onClick={() => toggleLock(p)}>{locked.includes(id) ? 'Locked' : 'Lock'}</button>
                  </span>
                </li>
              );
            })}
          </ul>
          <small className="muted">{locked.length} price{locked.length === 1 ? '' : 's'} locked on this device.</small>
        </article>
      </div>
    </section>
  );
}

export function ExpressHome() {
  const [slot, setSlot] = useState(() => load('sk_express_slot', 'slot-1h'));
  const chooseSlot = (id) => { setSlot(id); save('sk_express_slot', id); };
  const fresh = [...expressCatalog].sort((a, b) => b.freshness - a.freshness).slice(0, 8);
  const deals = [...expressCatalog].sort((a, b) => discountPct(b) - discountPct(a)).slice(0, 8);
  return (
    <main className="page express-page">
      <section className="express-hero">
        <div>
          <span className="express-kicker light"><Icon name="bolt" size={14} filled /> ShopKart Express</span>
          <h1>Groceries &amp; daily needs,<br />at your door in minutes</h1>
          <p>Fresh vegetables, fruits, dairy, staples and home essentials — with a freshness score on every item and free delivery above {formatINR(FREE_EXPRESS_ABOVE)}.</p>
          <div className="express-hero-points">
            <span><Icon name="clock" size={15} /> 10-min Express option</span>
            <span><Icon name="sparkles" size={15} /> Freshness meter</span>
            <span><Icon name="shield" size={15} /> Price-lock guarantee</span>
          </div>
        </div>
        <div className="express-hero-img">
          <ProductImg p={expressById[1001]} alt="Fresh vegetables" />
          <ProductImg p={expressById[2003]} alt="Fresh fruits" />
          <ProductImg p={expressById[4001]} alt="Fresh dairy" />
        </div>
      </section>

      <FreeDeliveryBar />

      <section className="section">
        <div className="section-head"><h2>Shop by category</h2></div>
        <div className="express-cat-grid">
          {expressCategories.map((c) => {
            const cover = expressCatalog.find((p) => p.expressSlug === c.slug);
            const count = expressCatalog.filter((p) => p.expressSlug === c.slug).length;
            return (
              <Link key={c.slug} to={`/express/${c.slug}`} className="express-cat-card" style={{ '--cat': c.color }}>
                <ProductImg p={cover} loading="lazy" />
                <span><b>{c.name}</b><small>{c.tagline} · {count} items</small></span>
                <Icon name="chevronRight" size={18} />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section">
        <div className="section-head"><h2>Choose your delivery slot<span className="sub">Green Slot batches nearby orders into one trip</span></h2></div>
        <SlotPicker value={slot} onChange={chooseSlot} />
      </section>

      <section className="section">
        <div className="section-head"><h2>Freshest right now<span className="sub">Highest freshness scores today</span></h2>
          <Link className="btn btn-viewall" to="/express/vegetables">View All</Link></div>
        <div className="express-grid">{fresh.map((p) => <ExpressCard key={p.id} p={p} />)}</div>
      </section>

      <RecipeToCart />
      <SmartTools />

      <section className="section">
        <div className="section-head"><h2>Express savings<span className="sub">Biggest discounts in daily needs</span></h2></div>
        <div className="express-grid">{deals.map((p) => <ExpressCard key={p.id} p={p} />)}</div>
      </section>
    </main>
  );
}

export function ExpressCategory() {
  const { slug } = useParams();
  const cat = expressCategoryBySlug[slug];
  const [sort, setSort] = useState('fresh');
  const items = useMemo(() => {
    const list = expressCatalog.filter((p) => p.expressSlug === slug);
    if (sort === 'price-low') return [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price-high') return [...list].sort((a, b) => b.price - a.price);
    if (sort === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    if (sort === 'discount') return [...list].sort((a, b) => discountPct(b) - discountPct(a));
    return [...list].sort((a, b) => b.freshness - a.freshness);
  }, [slug, sort]);
  if (!cat) return (
    <main className="page"><EmptyState icon="store" title="Category not found">
      <Link className="btn btn-primary" to="/express">Open ShopKart Express</Link></EmptyState></main>
  );
  return (
    <main className="page express-page">
      <p className="breadcrumb"><Link to="/">Home</Link> › <Link to="/express">ShopKart Express</Link> › <span>{cat.name}</span></p>
      <section className="express-cat-hero" style={{ '--cat': cat.color }}>
        <div><h1>{cat.name}</h1><p>{cat.tagline} · Delivered in minutes · Free above {formatINR(FREE_EXPRESS_ABOVE)}</p></div>
        <Icon name={cat.icon} size={44} strokeWidth={1.4} />
      </section>
      <FreeDeliveryBar />
      <div className="express-toolbar">
        <div className="express-cat-row">
          {expressCategories.map((c) => (
            <Link key={c.slug} to={`/express/${c.slug}`}
              className={`express-cat-chip${c.slug === slug ? ' on' : ''}`} style={{ '--cat': c.color }}>
              {c.name}
            </Link>
          ))}
        </div>
        <label className="sort-label">Sort
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="fresh">Freshness</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Rating</option>
            <option value="discount">Discount</option>
          </select>
        </label>
      </div>
      <div className="express-grid express-grid-wide">
        {items.map((p) => <ExpressCard key={p.id} p={p} />)}
      </div>
      <p className="muted small express-note">
        <RatingPill rating={4.5} /> Average freshness-checked quality · Every item shows its freshness score and harvest time before you buy.
      </p>
    </main>
  );
}
