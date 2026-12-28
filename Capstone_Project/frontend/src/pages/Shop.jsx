import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { loadLocal, reviewKey, useStore } from '../context/StoreContext.jsx';
import { Price, ProductCard, ProductImg, SkeletonGrid, Stars } from '../components/ui.jsx';
import { discountPct, formatINR } from '../data/catalog.js';

export function Listing() {
  const { products, loadingProducts, categoriesList } = useStore();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const cat = params.get('cat') || '';
  const [sort, setSort] = useState(params.get('sort') || 'popularity');
  const [maxPrice, setMaxPrice] = useState(60000);
  const [minRating, setMinRating] = useState(0);
  const [brand, setBrand] = useState('');
  const [minDiscount, setMinDiscount] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => { if (params.get('sort')) setSort(params.get('sort')); }, [params]);
  const brands = useMemo(() => [...new Set(products.map((p) => p.brand))].sort(), [products]);

  const results = useMemo(() => {
    let list = products.filter((p) => {
      if (cat && p.category !== cat) return false;
      if (q && !`${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q.toLowerCase())) return false;
      if (p.price > maxPrice) return false;
      if (p.rating < minRating) return false;
      if (brand && p.brand !== brand) return false;
      if (discountPct(p) < minDiscount) return false;
      if (inStockOnly && p.stock <= 0) return false;
      return true;
    });
    const by = {
      popularity: (a, b) => b.ratingCount - a.ratingCount,
      'price-low': (a, b) => a.price - b.price,
      'price-high': (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating,
      discount: (a, b) => discountPct(b) - discountPct(a),
    };
    return list.sort(by[sort] || by.popularity);
  }, [products, cat, q, maxPrice, minRating, brand, minDiscount, inStockOnly, sort]);

  const clear = () => { setMaxPrice(60000); setMinRating(0); setBrand(''); setMinDiscount(0); setInStockOnly(false); setParams({}); };

  return (
    <main className="page listing">
      <button className="btn btn-small filters-toggle" onClick={() => setShowFilters((s) => !s)}>⚙️ Filters</button>
      <aside className={`filters ${showFilters ? 'open' : ''}`}>
        <div className="filters-head"><h3>Filters</h3><button className="link" onClick={clear}>Clear all</button></div>
        <h4>Category</h4>
        <label><input type="radio" name="cat" checked={!cat} onChange={() => setParams(q ? { q } : {})} /> All</label>
        {categoriesList.map((c) => (
          <label key={c.id}><input type="radio" name="cat" checked={cat === c.name} onChange={() => setParams({ cat: c.name })} /> {c.name}</label>
        ))}
        <h4>Max price: {formatINR(maxPrice)}</h4>
        <input type="range" min="400" max="60000" step="100" value={maxPrice} onChange={(e) => setMaxPrice(+e.target.value)} />
        <div className="range-labels"><span>₹400</span><span>₹60,000</span></div>
        <h4>Rating</h4>
        {[0, 4, 4.3, 4.5].map((r) => <label key={r}><input type="radio" name="rating" checked={minRating === r} onChange={() => setMinRating(r)} /> {r === 0 ? 'Any rating' : `${r}★ & above`}</label>)}
        <h4>Brand</h4>
        <select value={brand} onChange={(e) => setBrand(e.target.value)}>
          <option value="">All brands</option>{brands.map((b) => <option key={b}>{b}</option>)}
        </select>
        <h4>Discount</h4>
        {[0, 30, 50, 60].map((d) => <label key={d}><input type="radio" name="disc" checked={minDiscount === d} onChange={() => setMinDiscount(d)} /> {d === 0 ? 'Any discount' : `${d}% or more`}</label>)}
        <h4>Availability</h4>
        <label><input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} /> In stock only</label>
      </aside>

      <section className="results">
        <div className="results-head">
          <div>
            <h1>{q ? `Results for “${q}”` : cat || 'All Products'}</h1>
            <p className="muted">Showing {results.length} of {products.length} products</p>
          </div>
          <label className="sort">Sort by
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="popularity">Popularity</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Rating</option>
              <option value="discount">Discount</option>
            </select>
          </label>
        </div>
        {loadingProducts ? <SkeletonGrid /> : results.length === 0 ? (
          <div className="empty"><div className="empty-icon">🔍</div><h2>No products found</h2><p>Try a different search or clear the filters.</p><button className="btn btn-primary" onClick={clear}>Clear filters</button></div>
        ) : <div className="grid">{results.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
      </section>
    </main>
  );
}

const thumbGradients = ['none', 'hue-rotate(40deg)', 'hue-rotate(120deg) saturate(1.2)', 'hue-rotate(220deg)'];

export function ProductDetail() {
  const { id } = useParams();
  const { productById, products, addToCart, toggleWishlist, inWishlist, user, toast } = useStore();
  const navigate = useNavigate();
  const p = productById(id);
  const [thumb, setThumb] = useState(0);
  const [qty, setQtyLocal] = useState(1);
  const [pincode, setPincode] = useState('');
  const [pinMsg, setPinMsg] = useState('');
  const [extraReviews, setExtraReviews] = useState(() => { try { return JSON.parse(localStorage.getItem(`sk_reviews_${id}`) || '[]'); } catch { return []; } });
  const [review, setReview] = useState({ rating: 5, text: '' });

  useEffect(() => { setThumb(0); setQtyLocal(1); setPinMsg(''); try { setExtraReviews(JSON.parse(localStorage.getItem(`sk_reviews_${id}`) || '[]')); } catch { setExtraReviews([]); } window.scrollTo(0, 0); }, [id]);

  if (!p) return <main className="page"><div className="empty"><div className="empty-icon">😕</div><h2>Product not found</h2><Link className="btn btn-primary" to="/products">Browse products</Link></div></main>;

  const similar = products.filter((x) => x.category === p.category && String(x.id) !== String(p.id)).slice(0, 4);
  const hiddenReviews = loadLocal('sk_hidden_reviews', []);
  const allReviews = [...extraReviews, ...(p.reviews || [])].filter((r) => !hiddenReviews.includes(reviewKey(p.id, r)));
  const deliveryDate = new Date(Date.now() + 3 * 864e5).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  const checkPin = () => {
    if (!/^\d{6}$/.test(pincode)) { setPinMsg('⚠️ Enter a valid 6-digit pincode'); return; }
    setPinMsg(`✅ Delivery to ${pincode} by ${deliveryDate} · ${p.price >= 499 ? 'FREE delivery' : 'Delivery ₹49'} · COD available`);
  };
  const submitReview = (e) => {
    e.preventDefault();
    if (!review.text.trim()) return;
    const r = { author: user?.name || 'Guest Customer', rating: +review.rating, text: review.text.trim(), date: new Date().toISOString().slice(0, 10) };
    const next = [r, ...extraReviews];
    setExtraReviews(next); localStorage.setItem(`sk_reviews_${id}`, JSON.stringify(next));
    setReview({ rating: 5, text: '' }); toast('Thanks! Your review is live ⭐');
  };

  return (
    <main className="page">
      <p className="breadcrumb"><Link to="/">Home</Link> › <Link to={`/products?cat=${encodeURIComponent(p.category)}`}>{p.category}</Link> › {p.name}</p>
      <section className="detail">
        <div className="gallery">
          <div className="gallery-main">
            {p.badge && <span className="badge-best">{p.badge}</span>}
            <button className={`heart ${inWishlist(p.id) ? 'active' : ''}`} onClick={() => toggleWishlist(p.id)}>{inWishlist(p.id) ? '❤️' : '🤍'}</button>
            <ProductImg p={p} className="detail-photo" style={{ filter: thumbGradients[thumb] }} />
          </div>
          <div className="thumbs">{thumbGradients.map((f, i) => (
            <button key={i} className={thumb === i ? 'on' : ''} onClick={() => setThumb(i)}><ProductImg p={p} style={{ filter: f }} /></button>
          ))}</div>
          <div className="detail-actions">
            <button className="btn btn-cart big" disabled={p.stock <= 0} onClick={() => addToCart(p.id, qty)}>🛒 Add to Cart</button>
            <button className="btn btn-buy big" disabled={p.stock <= 0} onClick={() => { addToCart(p.id, qty, true); navigate('/checkout'); }}>⚡ Buy Now</button>
          </div>
        </div>

        <div className="detail-info">
          <div className="card-brand">{p.brand} · {p.category}</div>
          <h1>{p.name}</h1>
          <div className="card-rating"><span className="rating-pill">{Number(p.rating).toFixed(1)} ★</span><Stars rating={p.rating} size={18} /><span className="muted">{Number(p.ratingCount).toLocaleString('en-IN')} ratings</span></div>
          <Price p={p} big />
          <p className="muted">Inclusive of all taxes</p>
          <div className={p.stock <= 0 ? 'stock out' : p.stock < 30 ? 'stock low' : 'stock'}>{p.stock <= 0 ? 'Out of stock' : p.stock < 30 ? `Hurry, only ${p.stock} left in stock!` : 'In stock, ready to ship'}</div>

          <div className="offers"><h3>🏷️ Available offers</h3><ul>
            <li><b>FIRST10</b> — 10% off up to ₹500 on orders above ₹999</li>
            <li><b>FESTIVE20</b> — 20% off up to ₹2,000 on orders above ₹2,999</li>
            <li><b>FREESHIP</b> — Free delivery on any order</li>
            <li>Free delivery on orders above ₹499 · Easy 7-day returns</li>
          </ul></div>

          <div className="pin-check">
            <span>📍 Deliver to</span>
            <input value={pincode} maxLength={6} inputMode="numeric" placeholder="Enter pincode" onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))} />
            <button className="btn btn-small" onClick={checkPin}>Check</button>
            {pinMsg && <p className="pin-msg">{pinMsg}</p>}
          </div>

          <div className="qty-row"><span>Quantity</span>
            <div className="stepper"><button onClick={() => setQtyLocal(Math.max(1, qty - 1))}>−</button><b>{qty}</b><button onClick={() => setQtyLocal(Math.min(10, qty + 1))}>+</button></div>
          </div>

          <h3>Highlights</h3>
          <ul className="highlights">{(p.highlights || []).map((h) => <li key={h}>{h}</li>)}</ul>
          <h3>Description</h3><p>{p.description}</p>
          <h3>Specifications</h3>
          <table className="specs"><tbody>
            <tr><td>Brand</td><td>{p.brand}</td></tr><tr><td>Category</td><td>{p.category}</td></tr>
            <tr><td>Model / SKU</td><td>SK-{String(p.id).padStart(4, '0')}</td></tr>
            {(p.highlights || []).map((h, i) => <tr key={h}><td>Feature {i + 1}</td><td>{h}</td></tr>)}
            <tr><td>Warranty</td><td>1 year brand warranty</td></tr><tr><td>Returns</td><td>7-day easy returns</td></tr>
          </tbody></table>
        </div>
      </section>

      <section className="section">
        <h2>⭐ Ratings &amp; Reviews</h2>
        <form className="review-form" onSubmit={submitReview}>
          <select value={review.rating} onChange={(e) => setReview({ ...review, rating: e.target.value })}>
            {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} ★</option>)}
          </select>
          <input value={review.text} onChange={(e) => setReview({ ...review, text: e.target.value })} placeholder="Write your review…" />
          <button className="btn btn-primary" type="submit">Post Review</button>
        </form>
        <div className="reviews">{allReviews.map((r, i) => (
          <article key={i} className="review"><div><span className="rating-pill">{r.rating} ★</span> <b>{r.author}</b> <span className="muted">· {r.date} · ✔ Verified Purchase</span></div><p>{r.text}</p></article>
        ))}</div>
      </section>

      {similar.length > 0 && (
        <section className="section"><div className="section-head"><h2>Similar Products</h2></div>
          <div className="grid">{similar.map((s) => <ProductCard key={s.id} p={s} />)}</div>
        </section>
      )}
    </main>
  );
}
