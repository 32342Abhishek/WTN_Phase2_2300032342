import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { loadLocal, reviewKey, useStore } from '../context/StoreContext.jsx';
import { Assured, Price, ProductCard, SkeletonGrid, Stars } from '../components/ui.jsx';
import Product360 from '../components/Product360.jsx';
import api from '../api.js';
import { deliveryDate, discountPct, emiPerMonth, formatINR, matchesQuery } from '../data/catalog.js';

export function Listing() {
  const { products, loadingProducts, categoriesList } = useStore();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const cat = params.get('cat') || '';
  const brandParam = params.get('brand') || '';
  const [sort, setSort] = useState(params.get('sort') || 'popularity');
  const [maxPrice, setMaxPrice] = useState(70000); // covers iPhone 15 at ₹65,999
  const [minRating, setMinRating] = useState(0);
  const [brand, setBrand] = useState('');
  const [minDiscount, setMinDiscount] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [assuredOnly, setAssuredOnly] = useState(false);
  const [freeDeliveryOnly, setFreeDeliveryOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => { if (params.get('sort')) setSort(params.get('sort')); }, [params]);
  // Brand deep-link from Home "Shop by Brand" (/products?brand=Apple).
  useEffect(() => { setBrand(brandParam); }, [brandParam]);
  const setBrandAndParam = (b) => {
    setBrand(b);
    const next = {};
    if (q) next.q = q;
    if (cat) next.cat = cat;
    if (b) next.brand = b;
    setParams(next);
  };
  const brands = useMemo(() => [...new Set(products.map((p) => p.brand))].sort(), [products]);

  const results = useMemo(() => {
    let list = products.filter((p) => {
      if (cat && p.category !== cat) return false;
      if (q && !matchesQuery(p, q)) return false;
      if (p.price > maxPrice) return false;
      if (p.rating < minRating) return false;
      if (brand && p.brand !== brand) return false;
      if (discountPct(p) < minDiscount) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (assuredOnly && !p.assured) return false;
      if (freeDeliveryOnly && p.price < 499) return false;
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
  }, [products, cat, q, maxPrice, minRating, brand, minDiscount, inStockOnly, assuredOnly, freeDeliveryOnly, sort]);

  const clear = () => { setMaxPrice(70000); setMinRating(0); setBrand(''); setMinDiscount(0); setInStockOnly(false); setAssuredOnly(false); setFreeDeliveryOnly(false); setParams({}); };

  return (
    <main className="page listing">
      <button className="btn btn-small filters-toggle" onClick={() => setShowFilters((s) => !s)}>⚙️ Filters</button>
      <aside className={`filters ${showFilters ? 'open' : ''}`}>
        <div className="filters-head"><h3>Filters</h3><button className="link" onClick={clear}>Clear all</button></div>
        <h4>Category</h4>
        <label><input type="radio" name="cat" checked={!cat} onChange={() => setParams({ ...(q ? { q } : {}), ...(brand ? { brand } : {}) })} /> All</label>
        {categoriesList.map((c) => (
          <label key={c.id}><input type="radio" name="cat" checked={cat === c.name} onChange={() => setParams({ cat: c.name, ...(brand ? { brand } : {}) })} /> {c.name}</label>
        ))}
        <h4>Max price: {formatINR(maxPrice)}</h4>
        <input type="range" min="400" max="70000" step="100" value={maxPrice} onChange={(e) => setMaxPrice(+e.target.value)} />
        <div className="range-labels"><span>₹400</span><span>₹70,000</span></div>
        <h4>Rating</h4>
        {[0, 4, 4.3, 4.5].map((r) => <label key={r}><input type="radio" name="rating" checked={minRating === r} onChange={() => setMinRating(r)} /> {r === 0 ? 'Any rating' : `${r}★ & above`}</label>)}
        <h4>Brand</h4>
        <select value={brand} onChange={(e) => setBrandAndParam(e.target.value)}>
          <option value="">All brands</option>{brands.map((b) => <option key={b}>{b}</option>)}
        </select>
        <h4>Discount</h4>
        {[0, 30, 50, 60].map((d) => <label key={d}><input type="radio" name="disc" checked={minDiscount === d} onChange={() => setMinDiscount(d)} /> {d === 0 ? 'Any discount' : `${d}% or more`}</label>)}
        <h4>Availability</h4>
        <label><input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} /> In stock only</label>
        <label><input type="checkbox" checked={assuredOnly} onChange={(e) => setAssuredOnly(e.target.checked)} /> ✔ ShopKart Assured</label>
        <label><input type="checkbox" checked={freeDeliveryOnly} onChange={(e) => setFreeDeliveryOnly(e.target.checked)} /> FREE delivery</label>
      </aside>

      <section className="results">
        <div className="results-head">
          <div>
            <p className="breadcrumb"><Link to="/">Home</Link> › {cat || 'All Products'}{brand ? ` › ${brand}` : ''}{q ? ` › “${q}”` : ''}</p>
            <h1>{q ? `Results for “${q}”` : brand ? `${brand} Store` : cat || 'All Products'}</h1>
            {brand && <p className="muted">Genuine {brand} products on ShopKart <button className="link" onClick={() => setBrandAndParam('')}>✕ clear brand</button></p>}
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

// Deterministic rating distribution that roughly matches the average.
function ratingBars(rating) {
  const five = Math.round(Math.min(82, Math.max(28, (rating - 3.4) * 52)));
  const four = Math.round((100 - five) * 0.52);
  const three = Math.round((100 - five - four) * 0.55);
  const two = Math.round((100 - five - four - three) * 0.55);
  return [[5, five], [4, four], [3, three], [2, two], [1, Math.max(0, 100 - five - four - three - two)]];
}

export function ProductDetail() {
  const { id } = useParams();
  const { productById, products, addToCart, toggleWishlist, inWishlist, user, toast,
    markViewed, recent, location, setLocation, online } = useStore();
  const navigate = useNavigate();
  const p = productById(id);
  const [qty, setQtyLocal] = useState(1);
  const [pincode, setPincode] = useState(location?.pincode || '');
  const [pinMsg, setPinMsg] = useState('');
  const [extraReviews, setExtraReviews] = useState(() => { try { return JSON.parse(localStorage.getItem(`sk_reviews_${id}`) || '[]'); } catch { return []; } });
  const [apiReviews, setApiReviews] = useState(null);
  const [review, setReview] = useState({ rating: 5, text: '' });
  const [helpful, setHelpful] = useState(() => { try { return JSON.parse(localStorage.getItem('sk_helpful') || '{}'); } catch { return {}; } });

  useEffect(() => {
    setQtyLocal(1); setPinMsg(''); setApiReviews(null);
    try { setExtraReviews(JSON.parse(localStorage.getItem(`sk_reviews_${id}`) || '[]')); } catch { setExtraReviews([]); }
    window.scrollTo(0, 0);
    // Real reviews from the backend when it is up.
    if (online && /^\d+$/.test(String(id))) {
      api.get(`/api/products/${id}/reviews`).then(({ data }) => {
        if (Array.isArray(data)) setApiReviews(data.map((r) => ({
          author: r.userName || r.author || 'Customer', rating: r.rating,
          text: r.comment || r.text || '', date: (r.createdAt || r.date || '').slice(0, 10),
        })));
      }).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, online]);

  useEffect(() => { if (p) markViewed(p.id); }, [p?.id]); // eslint-disable-line
  if (!p) return <main className="page"><div className="empty"><div className="empty-icon">😕</div><h2>Product not found</h2><Link className="btn btn-primary" to="/products">Browse products</Link></div></main>;

  const similar = products.filter((x) => x.category === p.category && String(x.id) !== String(p.id)).slice(0, 8);
  const recentItems = recent.map(productById).filter((x) => x && String(x.id) !== String(p.id)).slice(0, 8);
  const hiddenReviews = loadLocal('sk_hidden_reviews', []);
  const baseReviews = apiReviews && apiReviews.length ? apiReviews : (p.reviews || []);
  const allReviews = [...extraReviews, ...baseReviews].filter((r) => !hiddenReviews.includes(reviewKey(p.id, r)));
  const eta = deliveryDate(3);
  const wished = inWishlist(p.id);

  const checkPin = () => {
    if (!/^\d{6}$/.test(pincode)) { setPinMsg('⚠️ Enter a valid 6-digit pincode'); return; }
    setLocation({ city: location?.city || 'India', pincode });
    setPinMsg(`✅ Delivery to ${pincode} by ${eta} · ${p.price >= 499 ? 'FREE delivery' : 'Delivery ₹49'} · COD available`);
  };
  const submitReview = async (e) => {
    e.preventDefault();
    if (!review.text.trim()) return;
    const r = { author: user?.name || 'Guest Customer', rating: +review.rating, text: review.text.trim(), date: new Date().toISOString().slice(0, 10) };
    if (online && /^\d+$/.test(String(p.id))) {
      try {
        await api.post(`/api/products/${p.id}/reviews`,
          { userName: r.author, rating: r.rating, comment: r.text, title: '' });
        setApiReviews((list) => [r, ...(list || [])]);
        setReview({ rating: 5, text: '' }); toast('Thanks! Your review is live on the server ⭐');
        return;
      } catch { /* fall through to local */ }
    }
    const next = [r, ...extraReviews];
    setExtraReviews(next); localStorage.setItem(`sk_reviews_${id}`, JSON.stringify(next));
    setReview({ rating: 5, text: '' }); toast('Thanks! Your review is live ⭐ (offline demo)');
  };
  const markHelpful = (i) => {
    const key = `${p.id}:${i}`;
    const next = { ...helpful, [key]: (helpful[key] || 0) + 1 };
    setHelpful(next); localStorage.setItem('sk_helpful', JSON.stringify(next));
  };

  const buyPanel = (
    <aside className="buy-panel">
      <Price p={p} big />
      {p.assured && <Assured />}
      <p className="green">FREE delivery <b>{eta}</b>{location?.pincode ? ` to ${location.city} ${location.pincode}` : ''}</p>
      <p className="muted small">Or fastest delivery tomorrow, order within 6 hrs</p>
      <div className={p.stock <= 0 ? 'stock out' : p.stock < 30 ? 'stock low' : 'stock'}>
        {p.stock <= 0 ? 'Out of stock' : p.stock < 30 ? `Hurry, only ${p.stock} left in stock!` : 'In stock, ready to ship'}
      </div>
      <div className="qty-row"><span>Quantity</span>
        <div className="stepper"><button onClick={() => setQtyLocal(Math.max(1, qty - 1))}>−</button><b>{qty}</b>
        <button onClick={() => setQtyLocal(Math.min(10, qty + 1))}>+</button></div>
      </div>
      <button className="btn btn-cart big full" disabled={p.stock <= 0} onClick={() => addToCart(p.id, qty)}>🛒 Add to Cart</button>
      <button className="btn btn-buy big full" disabled={p.stock <= 0}
        onClick={() => { addToCart(p.id, qty, true); navigate('/checkout'); }}>⚡ Buy Now</button>
      <button className="btn full" onClick={() => toggleWishlist(p.id)}>{wished ? '❤️ Saved to Wishlist' : '🤍 Add to Wishlist'}</button>
      <div className="seller-box">
        <span>Ships from <b>ShopKart</b></span>
        <span>Sold by <b>{p.seller || 'ShopKart Retail'}</b> · 4.6 ★ seller rating</span>
        <span>↩️ 7-day easy returns · 🔒 Secure transaction</span>
        <span>💵 Cash on Delivery available</span>
      </div>
    </aside>
  );

  return (
    <main className="page">
      <p className="breadcrumb"><Link to="/">Home</Link> › <Link to={`/products?cat=${encodeURIComponent(p.category)}`}>{p.category}</Link> › <Link to={`/products?brand=${encodeURIComponent(p.brand)}`}>{p.brand}</Link> › {p.name}</p>
      <section className="detail detail-3col">
        <div className="gallery">
          <Product360 product={p}>
            {p.badge && <span className="badge-best">{p.badge}</span>}
            <button className={`heart ${wished ? 'active' : ''}`} aria-label="Toggle wishlist"
              onClick={(e) => { e.stopPropagation(); toggleWishlist(p.id); }}
              onMouseDown={(e) => e.stopPropagation()}>{wished ? '❤️' : '🤍'}</button>
          </Product360>
          <div className="detail-actions">
            <button className="btn btn-cart big" disabled={p.stock <= 0} onClick={() => addToCart(p.id, qty)}>🛒 Add to Cart</button>
            <button className="btn btn-buy big" disabled={p.stock <= 0} onClick={() => { addToCart(p.id, qty, true); navigate('/checkout'); }}>⚡ Buy Now</button>
          </div>
        </div>

        <div className="detail-info">
          <div className="card-brand">{p.brand} · {p.category}</div>
          <h1>{p.name}</h1>
          <div className="card-rating">
            <span className="rating-pill">{Number(p.rating).toFixed(1)} ★</span>
            <Stars rating={p.rating} size={18} />
            <span className="muted">{Number(p.ratingCount).toLocaleString('en-IN')} ratings &amp; {allReviews.length} reviews</span>
            {p.assured && <Assured />}
          </div>
          <div className="price-block">
            <span className="price-off big-off">−{discountPct(p)}%</span>
            <Price p={p} big />
          </div>
          <p className="muted">M.R.P.: <s>{formatINR(p.mrp)}</s> · Inclusive of all taxes</p>
          <p className="emi-line">EMI starts at <b>{formatINR(emiPerMonth(p.price))}/month</b> · No-Cost EMI on major cards</p>
          <div className={p.stock <= 0 ? 'stock out' : p.stock < 30 ? 'stock low' : 'stock'}>
            {p.stock <= 0 ? 'Out of stock' : p.stock < 30 ? `Hurry, only ${p.stock} left in stock!` : 'In stock, ready to ship'}
          </div>

          <div className="offers"><h3>🏷️ Available offers</h3><ul>
            <li><b>Bank Offer</b> — 10% instant discount up to ₹1,500 on HDFC Bank credit cards*</li>
            <li><b>FIRST10</b> — 10% off up to ₹500 on orders above ₹999</li>
            <li><b>FESTIVE20</b> — 20% off up to ₹2,000 on orders above ₹2,999</li>
            <li><b>Exchange Offer</b> — extra up to {formatINR(Math.round(p.price * 0.15))} off when you exchange an old product*</li>
            <li><b>No-Cost EMI</b> — from {formatINR(emiPerMonth(p.price))}/month for 12 months</li>
            <li><b>FREESHIP</b> — free delivery coupon, no minimum order</li>
            <li>Free delivery on orders above ₹499 · Easy 7-day returns</li>
          </ul><small className="muted">*Demo offers for the capstone storefront</small></div>

          <div className="pin-check">
            <span>📍 Deliver to</span>
            <input value={pincode} maxLength={6} inputMode="numeric" placeholder="Enter pincode" onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))} />
            <button className="btn btn-small" onClick={checkPin}>Check</button>
            {pinMsg ? <p className="pin-msg">{pinMsg}</p>
              : <p className="pin-msg">Delivery by <b>{eta}</b> · {p.price >= 499 ? 'FREE' : '₹49'} · COD available</p>}
          </div>

          <div className="service-row">
            <span>↩️ 7-day returns</span><span>🛡️ 1-year warranty</span>
            <span>💵 COD available</span><span>✔ ShopKart Assured</span>
          </div>

          <h3>Highlights</h3>
          <ul className="highlights">{(p.highlights || []).map((h) => <li key={h}>{h}</li>)}</ul>
          <h3>Description</h3><p>{p.description}</p>
          <h3>Specifications</h3>
          <table className="specs"><tbody>
            <tr><td>Brand</td><td>{p.brand}</td></tr><tr><td>Category</td><td>{p.category}</td></tr>
            <tr><td>Model / SKU</td><td>SK-{String(p.id).padStart(4, '0')}</td></tr>
            {(p.highlights || []).map((h, i) => <tr key={h}><td>Feature {i + 1}</td><td>{h}</td></tr>)}
            <tr><td>Seller</td><td>{p.seller || 'ShopKart Retail'}</td></tr>
            <tr><td>Warranty</td><td>1 year brand warranty</td></tr><tr><td>Returns</td><td>7-day easy returns</td></tr>
          </tbody></table>
        </div>

        {buyPanel}
      </section>

      <section className="section">
        <h2>⭐ Ratings &amp; Reviews</h2>
        <div className="rating-summary">
          <div className="rating-big"><b>{Number(p.rating).toFixed(1)} ★</b>
            <Stars rating={p.rating} size={20} />
            <span className="muted">{Number(p.ratingCount).toLocaleString('en-IN')} verified ratings</span></div>
          <div className="rating-bars">
            {ratingBars(Number(p.rating)).map(([star, pct]) => (
              <div key={star} className="rating-bar-row"><span>{star} ★</span>
                <div className="rating-bar"><i style={{ width: `${pct}%` }} className={star >= 4 ? 'good' : star === 3 ? 'mid' : 'bad'} /></div>
                <span className="muted">{pct}%</span></div>
            ))}
          </div>
        </div>
        <form className="review-form" onSubmit={submitReview}>
          <select value={review.rating} onChange={(e) => setReview({ ...review, rating: e.target.value })}>
            {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} ★</option>)}
          </select>
          <input value={review.text} onChange={(e) => setReview({ ...review, text: e.target.value })} placeholder="Write your review…" />
          <button className="btn btn-primary" type="submit">Post Review</button>
        </form>
        <div className="reviews">{allReviews.map((r, i) => (
          <article key={i} className="review">
            <div><span className="rating-pill">{r.rating} ★</span> <b>{r.author}</b>
              <span className="muted"> · {r.date} · ✔ Verified Purchase · {location?.city || 'India'}</span></div>
            <p>{r.text}</p>
            <button className="link" onClick={() => markHelpful(i)}>👍 Helpful ({helpful[`${p.id}:${i}`] || 0})</button>
          </article>
        ))}</div>
      </section>

      {similar.length > 0 && (
        <section className="section"><div className="section-head"><h2>Similar Products</h2>
          <Link className="btn btn-small" to={`/products?cat=${encodeURIComponent(p.category)}`}>View All →</Link></div>
          <div className="rail">{similar.map((s) => <ProductCard key={s.id} p={s} />)}</div>
        </section>
      )}
      {recentItems.length > 0 && (
        <section className="section"><div className="section-head"><h2>👀 Recently Viewed</h2></div>
          <div className="rail">{recentItems.map((s) => <ProductCard key={s.id} p={s} />)}</div>
        </section>
      )}
      <div className="sticky-buybar">
        <div><b>{formatINR(p.price)}</b> <s className="muted">{formatINR(p.mrp)}</s>
          <span className="green"> {discountPct(p)}% off</span><small>Delivery by {eta}</small></div>
        <button className="btn btn-cart" disabled={p.stock <= 0} onClick={() => addToCart(p.id, qty)}>🛒 Add to Cart</button>
        <button className="btn btn-buy" disabled={p.stock <= 0} onClick={() => { addToCart(p.id, qty, true); navigate('/checkout'); }}>⚡ Buy Now</button>
      </div>
    </main>
  );
}
