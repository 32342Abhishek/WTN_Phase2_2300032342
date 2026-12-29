import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { loadLocal, reviewKey, useStore } from '../context/StoreContext.jsx';
import { Assured, EmptyState, Icon, Price, ProductCard, RatingPill, ScrollRail, SkeletonGrid, Stars } from '../components/ui.jsx';
import ProductGallery from '../components/ProductGallery.jsx';
import { CompareButton } from '../components/Compare.jsx';

// Interactive No-Cost EMI calculator (frontend maths on the live price).
function EmiCalculator({ price }) {
  const [months, setMonths] = useState(12);
  const monthly = Math.ceil(price / months);
  return (
    <div className="emi-calc">
      <h3><Icon name="card" size={17} /> No-Cost EMI Calculator</h3>
      <div className="emi-months" role="tablist" aria-label="EMI duration">
        {[3, 6, 9, 12].map((m) => (
          <button key={m} type="button" role="tab" aria-selected={months === m}
            className={months === m ? 'on' : ''} onClick={() => setMonths(m)}>{m} months</button>
        ))}
      </div>
      <p>Pay <b>{formatINR(monthly)}/month</b> for {months} months · Total {formatINR(monthly * months)}
        <small> No-cost EMI on major bank cards at checkout. Final plan is confirmed by your bank.</small></p>
    </div>
  );
}
import { specsForProduct } from '../data/specs.js';
import api from '../api.js';
import { catalogById, deliveryDate, discountPct, emiPerMonth, formatINR, matchesQuery } from '../data/catalog.js';
import { FreshnessMeter } from './Express.jsx';
import { FREE_EXPRESS_ABOVE } from '../data/express.js';

// Keep stock/prices fresh without a reload: refresh on mount, when the
// tab regains focus/visibility, and on a light 30s interval while visible.
// StoreContext only replaces product state when visible data changed, so
// the grid and cart badge do not flicker.
function useLiveStock() {
  const { online, refreshProducts } = useStore();
  useEffect(() => {
    if (online !== true) return undefined;
    const tick = () => { if (document.visibilityState !== 'hidden') refreshProducts(); };
    tick();
    const timer = setInterval(tick, 30000);
    const onVisible = () => { if (document.visibilityState === 'visible') refreshProducts(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
    };
  }, [online, refreshProducts]);
}

export function Listing() {
  const { products, loadingProducts, categoriesList, isAdmin } = useStore();
  useLiveStock();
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
  const [visibleCount, setVisibleCount] = useState(12);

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
  const catCounts = useMemo(() => {
    const counts = {};
    products.forEach((p) => { counts[p.category] = (counts[p.category] || 0) + 1; });
    return counts;
  }, [products]);
  // Brand counts reflect the current category/search so they stay truthful.
  const brandCounts = useMemo(() => {
    const counts = {};
    products.forEach((p) => {
      if (cat && p.category !== cat) return;
      if (q && !matchesQuery(p, q)) return;
      counts[p.brand] = (counts[p.brand] || 0) + 1;
    });
    return counts;
  }, [products, cat, q]);
  // Pagination restarts whenever any filter or the sort changes.
  useEffect(() => { setVisibleCount(12); },
    [cat, q, brand, maxPrice, minRating, minDiscount, inStockOnly, assuredOnly, freeDeliveryOnly, sort]);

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

  const sortOptions = [
    ['popularity', 'Popularity'],
    ['price-low', 'Price -- Low to High'],
    ['price-high', 'Price -- High to Low'],
    ['rating', 'Rating'],
    ['discount', 'Discount'],
  ];

  const keepParams = (overrides = {}) => {
    const next = {};
    if (q) next.q = q;
    if (cat) next.cat = cat;
    if (brand) next.brand = brand;
    Object.assign(next, overrides);
    Object.keys(next).forEach((k) => { if (!next[k]) delete next[k]; });
    return next;
  };
  const chips = [
    q && { key: 'q', label: `Search: "${q}"`, clear: () => setParams(keepParams({ q: '' })) },
    cat && { key: 'cat', label: cat, clear: () => setParams(keepParams({ cat: '' })) },
    brand && { key: 'brand', label: brand, clear: () => setBrandAndParam('') },
    minRating > 0 && { key: 'rating', label: `Rated ${minRating.toFixed(1)} & above`, clear: () => setMinRating(0) },
    minDiscount > 0 && { key: 'discount', label: `${minDiscount}% or more off`, clear: () => setMinDiscount(0) },
    maxPrice < 70000 && { key: 'price', label: `Up to ${formatINR(maxPrice)}`, clear: () => setMaxPrice(70000) },
    assuredOnly && { key: 'assured', label: 'ShopKart Assured', clear: () => setAssuredOnly(false) },
    freeDeliveryOnly && { key: 'freedelivery', label: 'Free delivery', clear: () => setFreeDeliveryOnly(false) },
    inStockOnly && { key: 'instock', label: 'In stock only', clear: () => setInStockOnly(false) },
  ].filter(Boolean);
  const visible = results.slice(0, visibleCount);

  return (
    <main className="page listing">
      <button type="button" className="btn btn-small filters-toggle" onClick={() => setShowFilters((s) => !s)}>
        <Icon name="filter" size={15} /> Filters
      </button>
      <aside className={`filters ${showFilters ? 'open' : ''}`}>
        <div className="filters-head">
          <div className="filters-head-text">
            <h3>Filters</h3>
            <span className="filters-sub">{chips.length ? `${chips.length} active` : 'Refine your results'}</span>
          </div>
          <button type="button" className="link filters-clear" onClick={clear}>Clear all</button>
        </div>

        <div className="filter-section">
          <h4>Categories</h4>
          <label className="filter-option">
            <input type="checkbox" checked={!cat} onChange={() => setParams(keepParams({ cat: '' }))} />
            <span className="filter-label">All categories</span>
            <span className="filter-count">{products.length}</span>
          </label>
          {categoriesList.map((c) => (
            <label key={c.id} className="filter-option">
              <input type="checkbox" checked={cat === c.name}
                onChange={() => setParams(keepParams({ cat: cat === c.name ? '' : c.name }))} />
              <span className="filter-label">{c.name}</span>
              <span className="filter-count">{catCounts[c.name] || 0}</span>
            </label>
          ))}
        </div>

        <div className="filter-section">
          <h4>Price</h4>
          <input type="range" min="400" max="70000" step="100" value={maxPrice}
            aria-label="Maximum price" onChange={(e) => setMaxPrice(+e.target.value)} />
          <div className="range-labels"><span>{formatINR(400)}</span><span>Up to {formatINR(maxPrice)}</span></div>
        </div>

        <div className="filter-section">
          <h4>Customer Ratings</h4>
          {[4.5, 4.3, 4].map((r) => (
            <label key={r} className="filter-option">
              <input type="checkbox" checked={minRating === r} onChange={() => setMinRating(minRating === r ? 0 : r)} />
              <span className="filter-label">
                <span className="rating-pill">{r.toFixed(1)}<Icon name="star" size={11} filled strokeWidth={1} /></span> &amp; above
              </span>
              <span className="filter-count">{products.filter((p) => p.rating >= r).length}</span>
            </label>
          ))}
        </div>

        <div className="filter-section">
          <h4>Brand</h4>
          <div className="brand-list">
            {brands.map((b) => (
              <label key={b} className="filter-option">
                <input type="checkbox" checked={brand === b} onChange={() => setBrandAndParam(brand === b ? '' : b)} />
                <span className="filter-label">{b}</span>
                <span className="filter-count">{brandCounts[b] || 0}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="filter-section">
          <h4>Discount</h4>
          {[60, 50, 30].map((d) => (
            <label key={d} className="filter-option">
              <input type="checkbox" checked={minDiscount === d} onChange={() => setMinDiscount(minDiscount === d ? 0 : d)} />
              <span className="filter-label">{d}% or more</span>
              <span className="filter-count">{products.filter((p) => discountPct(p) >= d).length}</span>
            </label>
          ))}
        </div>

        <div className="filter-section">
          <h4>{isAdmin ? 'Availability' : 'Availability & Offers'}</h4>
          <label className="filter-option"><input type="checkbox" checked={assuredOnly} onChange={(e) => setAssuredOnly(e.target.checked)} /> <span className="filter-label"><Assured /></span></label>
          {!isAdmin && <label className="filter-option"><input type="checkbox" checked={freeDeliveryOnly} onChange={(e) => setFreeDeliveryOnly(e.target.checked)} /> <span className="filter-label">Free delivery</span></label>}
          <label className="filter-option"><input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} /> <span className="filter-label">In stock only</span></label>
        </div>
      </aside>

      <section className="results">
        <p className="breadcrumb">
          {isAdmin
            ? <><Link to="/admin">Admin Dashboard</Link> › <Link to="/admin?tab=Products">Manage Products</Link></>
            : <><Link to="/">Home</Link> › <Link to="/products">Shop</Link></>}
          {cat && <> › <span>{cat}</span></>}
          {brand && <> › <span>{brand}</span></>}
          {q && <> › <span>&ldquo;{q}&rdquo;</span></>}
          {!cat && !brand && !q && <> › <span>All Products</span></>}
        </p>
        <div className="results-head">
          <h1>{isAdmin ? (q ? `Manage products matching "${q}"` : brand ? `Manage ${brand} products` : cat ? `Manage ${cat}` : 'Manage Products') : q ? `Results for "${q}"` : brand ? `${brand} Store` : cat || 'All Products'}
            {' '}<span className="muted results-count">(Showing {visible.length} of {results.length} products)</span></h1>
        </div>
        {chips.length > 0 && (
          <div className="filter-chips" aria-label="Active filters">
            {chips.map((chip) => (
              <span key={chip.key} className="filter-chip active-filter">
                {chip.label}
                <button type="button" className="filter-chip-x" aria-label={`Clear filter ${chip.label}`} onClick={chip.clear}>
                  <Icon name="x" size={13} />
                </button>
              </span>
            ))}
            <button type="button" className="filter-chip-clear link" onClick={clear}>Clear all</button>
          </div>
        )}
        <div className="sort-tabs sort-bar" role="tablist" aria-label="Sort products">
          <span className="sort-label">Sort By</span>
          {sortOptions.map(([value, label]) => (
            <button key={value} type="button" role="tab" aria-selected={sort === value}
              className={sort === value ? 'on' : ''} onClick={() => setSort(value)}>{label}</button>
          ))}
          <span className="sort-count">{results.length} {results.length === 1 ? 'product' : 'products'}</span>
        </div>
        {loadingProducts ? <SkeletonGrid /> : results.length === 0 ? (
          <EmptyState icon="search" title="No products found">
            <p>Try a different search or clear the filters.</p>
            <button type="button" className="btn btn-primary" onClick={clear}>Clear filters</button>
          </EmptyState>
        ) : (
          <>
            <div className="grid">{visible.map((p) => <ProductCard key={p.id} p={p} />)}</div>
            {visibleCount < results.length ? (
              <div className="load-more-wrap">
                <button type="button" className="btn load-more" onClick={() => setVisibleCount((n) => n + 12)}>
                  Load More Products
                  <span className="load-more-count">({results.length - visibleCount} remaining)</span>
                </button>
                <span className="load-more-note">Showing {visible.length} of {results.length} products</span>
              </div>
            ) : results.length > 12 && (
              <p className="load-more-end">You have seen all {results.length} products</p>
            )}
          </>
        )}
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
  const { productById, products, addToCart, toggleWishlist, inWishlist, user, isAdmin, toast,
    markViewed, recent, location, setLocation, online } = useStore();
  const navigate = useNavigate();
  useLiveStock();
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
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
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
  if (!p) return <main className="page"><EmptyState icon="search" title="Product not found"><p>This product may have been removed.</p><Link className="btn btn-primary" to="/products">Browse products</Link></EmptyState></main>;

  const similar = products.filter((x) => x.category === p.category && String(x.id) !== String(p.id)).slice(0, 8);
  const recentItems = recent.map(productById).filter((x) => x && String(x.id) !== String(p.id)).slice(0, 8);
  const hiddenReviews = loadLocal('sk_hidden_reviews', []);
  const baseReviews = apiReviews && apiReviews.length ? apiReviews : (p.reviews || []);
  const allReviews = [...extraReviews, ...baseReviews].filter((r) => !hiddenReviews.includes(reviewKey(p.id, r)));
  const eta = deliveryDate(3);
  const wished = inWishlist(p.id);
  const specs = specsForProduct(p, catalogById[String(p.id)]?.brand);

  const checkPin = () => {
    if (!/^\d{6}$/.test(pincode)) { setPinMsg('Please enter a valid 6-digit pincode.'); return; }
    setLocation({ city: location?.city || 'India', pincode });
    setPinMsg(`Delivery to ${pincode} by ${eta} · ${p.price >= 499 ? 'Free delivery' : 'Delivery ₹49'} · COD available`);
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
        setReview({ rating: 5, text: '' }); toast('Thanks! Your review is now live.');
        return;
      } catch { /* fall through to local */ }
    }
    const next = [r, ...extraReviews];
    setExtraReviews(next); localStorage.setItem(`sk_reviews_${id}`, JSON.stringify(next));
    setReview({ rating: 5, text: '' }); toast('Thanks! Your review is now live.');
  };
  const markHelpful = (i) => {
    const key = `${p.id}:${i}`;
    const next = { ...helpful, [key]: (helpful[key] || 0) + 1 };
    setHelpful(next); localStorage.setItem('sk_helpful', JSON.stringify(next));
  };

  return (
    <main className="page">
      {isAdmin
        ? <p className="breadcrumb"><Link to="/admin">Admin Dashboard</Link> › <Link to="/admin?tab=Products">Manage Products</Link> › <Link to={`/products?cat=${encodeURIComponent(p.category)}`}>{p.category}</Link> › <span>{p.name}</span></p>
        : p.express
          ? <p className="breadcrumb"><Link to="/">Home</Link> › <Link to="/express">ShopKart Express</Link> › <Link to={`/express/${p.expressSlug}`}>{p.category}</Link> › <span>{p.name}</span></p>
          : <p className="breadcrumb"><Link to="/">Home</Link> › <Link to="/products">Shop</Link> › <Link to={`/products?cat=${encodeURIComponent(p.category)}`}>{p.category}</Link> › <Link to={`/products?brand=${encodeURIComponent(p.brand)}`}>{p.brand}</Link> › <span>{p.name}</span></p>}
      <section className="detail">
        <div className="gallery">
          <ProductGallery product={p} specs={specs}>
            {p.badge && <span className="badge-best">{p.badge}</span>}
            {!isAdmin && <button className={`heart ${wished ? 'active' : ''}`} aria-label="Toggle wishlist"
              onClick={(e) => { e.stopPropagation(); toggleWishlist(p.id); }}
              onMouseDown={(e) => e.stopPropagation()}><Icon name="heart" size={18} filled={wished} /></button>}
          </ProductGallery>
          <div className="gallery-actions">
            {isAdmin ? (<>
              <div className="detail-actions">
                <Link className="btn btn-cart big" to={`/admin?tab=Products&edit=${p.id}`}><Icon name="edit" size={19} /> Edit Product</Link>
                <Link className="btn btn-buy big" to="/admin?tab=Inventory"><Icon name="list" size={18} /> Manage Stock</Link>
              </div>
              <div className="detail-sub-actions admin-detail-meta">
                <span><Icon name="box" size={16} /> Stock: <b>{p.stock}</b></span>
                <span>{p.stock <= 0 ? 'Out of stock' : p.stock < 30 ? 'Low stock' : 'In stock'}</span>
                <span>SKU SK-{String(p.id).padStart(4, '0')}</span>
              </div>
            </>) : (<>
            <div className="detail-actions">
              <button type="button" className="btn btn-cart big" disabled={p.stock <= 0} onClick={() => addToCart(p.id, qty)}>
                <Icon name="cart" size={19} /> Add to Cart</button>
              <button type="button" className="btn btn-buy big" disabled={p.stock <= 0}
                onClick={() => { addToCart(p.id, qty, true); navigate('/checkout'); }}>
                <Icon name="bolt" size={18} filled /> Buy Now</button>
            </div>
            <div className="detail-sub-actions">
              <div className="qty-row"><span>Quantity</span>
                <div className="stepper">
                  <button type="button" aria-label="Decrease quantity" onClick={() => setQtyLocal(Math.max(1, qty - 1))}><Icon name="minus" size={15} /></button>
                  <b>{qty}</b>
                  <button type="button" aria-label="Increase quantity" onClick={() => setQtyLocal(Math.min(10, qty + 1))}><Icon name="plus" size={15} /></button>
                </div>
              </div>
              <button type="button" className="link" onClick={() => toggleWishlist(p.id)}>
                <Icon name="heart" size={17} filled={wished} /> {wished ? 'Saved to Wishlist' : 'Add to Wishlist'}
              </button>
            </div>
            </>)}
          </div>
        </div>

        <div className="detail-info">
          <Link className="detail-brand" to={`/products?brand=${encodeURIComponent(p.brand)}`}>{isAdmin ? `Brand: ${p.brand} — view catalogue` : `Visit the ${p.brand} Store`}</Link>
          <h1>{p.name}</h1>
          <div className="card-rating">
            <RatingPill rating={p.rating} />
            <Stars rating={p.rating} size={18} />
            <span className="muted">{Number(p.ratingCount).toLocaleString('en-IN')} ratings &amp; {allReviews.length} reviews</span>
            {p.assured && <Assured />}
          </div>
          <div className="price-block">
            <span className="price-off big-off">−{discountPct(p)}%</span>
            <Price p={p} big />
          </div>
          <p className="muted">M.R.P.: <s>{formatINR(p.mrp)}</s> · Inclusive of all taxes{p.express ? ` · Pack size ${p.unit}` : ''}</p>
          {isAdmin ? (
            <div className="express-detail-box admin-detail-box">
              <span><Icon name="box" size={15} /> Stock <b>{p.stock}</b> · {p.stock <= 0 ? 'Out of stock' : p.stock < 30 ? 'Low stock — restock soon' : 'Healthy stock'}</span>
              <span><Icon name="tag" size={15} /> Selling price {formatINR(p.price)} · MRP {formatINR(p.mrp)} · {discountPct(p)}% discount</span>
              <span><Icon name="layers" size={15} /> {p.category} · {p.brand} · SKU SK-{String(p.id).padStart(4, '0')}</span>
            </div>
          ) : p.express ? (
            <div className="express-detail-box">
              <FreshnessMeter p={p} />
              <span><Icon name="bolt" size={15} filled /> Express delivery in minutes · Free above {formatINR(FREE_EXPRESS_ABOVE)}</span>
              <span><Icon name="lock" size={15} /> Price-lock available on staples in ShopKart Express</span>
            </div>
          ) : (<>
            <p className="emi-line">EMI starts at <b>{formatINR(emiPerMonth(p.price))}/month</b> · No-Cost EMI on major cards</p>
            <EmiCalculator price={p.price} />
          </>)}
          <div className="detail-tools">
            {!isAdmin && <CompareButton p={p} className="detail-compare" />}
            {isAdmin && <Link className="compare-btn" to="/admin?tab=Reviews"><Icon name="star" size={15} /> Manage Reviews</Link>}
            <button type="button" className="compare-btn" onClick={async () => {
              const url = window.location.href;
              try {
                if (navigator.share) { await navigator.share({ title: p.name, text: `${p.name} on ShopKart`, url }); return; }
                throw new Error('no share');
              } catch {
                try { await navigator.clipboard.writeText(url); toast('Product link copied — share it anywhere'); }
                catch { toast('Copy this page address from your browser to share', 'info'); }
              }
            }}><Icon name="copy" size={15} /> Share</button>
            {!isAdmin && <Link className="compare-btn" to="/deals"><Icon name="percent" size={15} /> More deals</Link>}
          </div>
          <div className={p.stock <= 0 ? 'stock out' : p.stock < 30 ? 'stock low' : 'stock'}>
            {p.stock <= 0 ? 'Out of stock' : p.stock < 30 ? `Hurry, only ${p.stock} left in stock!` : 'In stock, ready to ship'}
          </div>

          {!isAdmin && <div className="offers"><h3><Icon name="tag" size={18} /> Available offers</h3><ul>
            <li><Icon name="tag" size={15} /><span><b>Bank Offer</b> — 10% instant discount up to ₹1,500 on HDFC Bank credit cards*</span></li>
            <li><Icon name="tag" size={15} /><span><b>FIRST10</b> — 10% off up to ₹500 on orders above ₹999</span></li>
            <li><Icon name="tag" size={15} /><span><b>FESTIVE20</b> — 20% off up to ₹2,000 on orders above ₹2,999</span></li>
            <li><Icon name="tag" size={15} /><span><b>Exchange Offer</b> — extra up to {formatINR(Math.round(p.price * 0.15))} off when you exchange an old product*</span></li>
            <li><Icon name="tag" size={15} /><span><b>No-Cost EMI</b> — from {formatINR(emiPerMonth(p.price))}/month for 12 months</span></li>
            <li><Icon name="tag" size={15} /><span><b>FREESHIP</b> — free delivery coupon, no minimum order</span></li>
          </ul><small className="muted">*Terms and conditions apply</small></div>}

          {!isAdmin && <div className="pin-check">
            <span className="pin-label"><Icon name="location" size={17} /> Delivery</span>
            <input value={pincode} maxLength={6} inputMode="numeric" placeholder="Enter pincode" onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))} />
            <button className="btn btn-small" onClick={checkPin}>Check</button>
            {pinMsg ? <p className="pin-msg">{pinMsg}</p>
              : <p className="pin-msg">Delivery by <b>{eta}</b> · {p.price >= 499 ? <span className="green">Free delivery</span> : 'Delivery ₹49'} · COD available</p>}
          </div>}

          {!isAdmin && <div className="service-row">
            <span><Icon name="refresh" size={22} />7-day easy returns</span>
            <span><Icon name="shield" size={22} />1-year brand warranty</span>
            <span><Icon name="cash" size={22} />Cash on Delivery</span>
            <span><Icon name="truck" size={22} />Fast doorstep delivery</span>
          </div>}
          <div className="seller-box">
            <span>Seller: <b>{p.seller || 'ShopKart Retail'}</b> · 4.6 seller rating</span>
            <span>Ships from ShopKart fulfilment centre · Secure transaction</span>
          </div>

          <h3>Highlights</h3>
          <ul className="detail-keypoints">
            {(p.highlights || []).map((h) => (
              <li key={h}><Icon name="checkCircle" size={16} /><span>{h}</span></li>
            ))}
          </ul>
          <a className="specs-link" href="#specifications">
            <Icon name="list" size={16} /> View full specifications
          </a>
          <p className="muted small">Tip: the last gallery image shows the key highlights with arrows; full specifications are in the table below.</p>
        </div>
      </section>

      <div className="detail-sections">
        <section className="detail-card">
          <h2><Icon name="sparkles" size={20} /> Highlights</h2>
          {specs.keyFeatures.length > 0 && (
            <div className="key-feature-grid">
              {specs.keyFeatures.slice(0, 6).map((f, i) => (
                <div className="spec-tile" key={`${f.label}-${i}`}>
                  <span className="spec-tile-icon"><Icon name={f.icon || 'checkCircle'} size={19} /></span>
                  <small>{f.label}</small><b>{f.value}</b>
                </div>
              ))}
            </div>
          )}
          <ul className="highlights-grid">
            {(p.highlights || []).map((h) => (
              <li key={h}><Icon name="check" size={16} strokeWidth={3} /><span>{h}</span></li>
            ))}
          </ul>
        </section>

        <section className="detail-card" id="specifications">
          <h2><Icon name="list" size={20} /> Specifications</h2>
          <div className="spec-table-wrap">
            {specs.groups.map((g) => (
              <div className="spec-table-group" key={g.title}>
                <h3>{g.title}</h3>
                <table className="spec-table"><tbody>
                  {g.rows.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}
                </tbody></table>
              </div>
            ))}
            <div className="spec-table-group">
              <h3>General</h3>
              <table className="spec-table"><tbody>
                <tr><td>Brand</td><td>{p.brand}</td></tr>
                <tr><td>Category</td><td>{p.category}</td></tr>
                <tr><td>Model / SKU</td><td>SK-{String(p.id).padStart(4, '0')}</td></tr>
                <tr><td>Seller</td><td>{p.seller || 'ShopKart Retail'}</td></tr>
              </tbody></table>
            </div>
          </div>
        </section>

        <section className="detail-card">
          <h2><Icon name="info" size={20} /> About this product</h2>
          <p className="about-text">{specs.about || p.description}</p>
        </section>

        <section className="detail-card">
          <h2><Icon name="shield" size={20} /> Warranty, Delivery &amp; Returns</h2>
          <div className="warranty-grid">
            <div className="warranty-card"><Icon name="shield" size={26} /><b>Brand Warranty</b>
              <p>{(specs.groups.flatMap((g) => g.rows).find(([k]) => k === 'Warranty') || [])[1] || 'Brand warranty as applicable, with ShopKart quality checks.'}</p></div>
            <div className="warranty-card"><Icon name="truck" size={26} /><b>Fast Delivery</b>
              <p>Delivery by {eta}. {p.price >= 499 ? 'Free delivery on this product.' : 'Delivery charge ₹49.'} Cash on Delivery available.</p></div>
            <div className="warranty-card"><Icon name="refresh" size={26} /><b>7-Day Easy Returns</b>
              <p>Changed your mind? Return within 7 days for a refund or replacement.</p></div>
            <div className="warranty-card"><Icon name="lock" size={26} /><b>Secure Payments</b>
              <p>Pay safely by card, UPI, net banking or Cash on Delivery.</p></div>
          </div>
        </section>
      </div>

      <section className="section">
        <h2>Ratings &amp; Reviews</h2>
        <div className="rating-summary">
          <div className="rating-big"><span className="rating-num">{Number(p.rating).toFixed(1)}<Icon name="star" size={30} filled /></span>
            <Stars rating={p.rating} size={20} />
            <span className="muted">{Number(p.ratingCount).toLocaleString('en-IN')} verified ratings</span></div>
          <div className="rating-bars">
            {ratingBars(Number(p.rating)).map(([star, pct]) => (
              <div key={star} className="rating-bar-row"><span className="rb-label">{star}<Icon name="star" size={12} filled /></span>
                <div className="rating-bar"><i style={{ width: `${pct}%` }} className={star >= 4 ? 'good' : star === 3 ? 'mid' : 'bad'} /></div>
                <span className="muted">{pct}%</span></div>
            ))}
          </div>
        </div>
        {!isAdmin && <form className="review-form" onSubmit={submitReview}>
          <select value={review.rating} onChange={(e) => setReview({ ...review, rating: e.target.value })}>
            {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} star{r > 1 ? 's' : ''}</option>)}
          </select>
          <input value={review.text} onChange={(e) => setReview({ ...review, text: e.target.value })} placeholder="Write your review…" />
          <button className="btn btn-primary" type="submit">Post Review</button>
        </form>}
        <div className="reviews">{allReviews.map((r, i) => (
          <article key={i} className="review">
            <div className="review-head"><RatingPill rating={r.rating} /> <b>{r.author}</b>
              <span className="verified"><Icon name="checkCircle" size={14} /> Certified Buyer{location?.city ? `, ${location.city}` : ''} · {r.date}</span></div>
            <p>{r.text}</p>
            <button type="button" className="link" onClick={() => markHelpful(i)}><Icon name="thumbsUp" size={15} /> Helpful ({helpful[`${p.id}:${i}`] || 0})</button>
          </article>
        ))}</div>
      </section>

      {similar.length > 0 && (
        <section className="section"><div className="section-head"><h2>Similar Products</h2>
          <Link className="btn btn-viewall" to={`/products?cat=${encodeURIComponent(p.category)}`}>View All</Link></div>
          <ScrollRail className="rail-cards">{similar.map((s) => <ProductCard key={s.id} p={s} />)}</ScrollRail>
        </section>
      )}
      {recentItems.length > 0 && (
        <section className="section"><div className="section-head"><h2>Recently Viewed</h2></div>
          <ScrollRail className="rail-cards">{recentItems.map((s) => <ProductCard key={s.id} p={s} />)}</ScrollRail>
        </section>
      )}
      <div className="sticky-buybar">
        <div><b>{formatINR(p.price)}</b> <s className="muted">{formatINR(p.mrp)}</s>
          <span className="green"> {discountPct(p)}% off</span><small>{isAdmin ? `Stock ${p.stock} · ${p.category}` : `Delivery by ${eta}`}</small></div>
        {isAdmin ? (<>
          <Link className="btn btn-cart" to={`/admin?tab=Products&edit=${p.id}`}><Icon name="edit" size={17} /> Edit Product</Link>
          <Link className="btn btn-buy" to="/admin?tab=Inventory"><Icon name="list" size={16} /> Manage Stock</Link>
        </>) : (<>
          <button type="button" className="btn btn-cart" disabled={p.stock <= 0} onClick={() => addToCart(p.id, qty)}><Icon name="cart" size={17} /> Add to Cart</button>
          <button type="button" className="btn btn-buy" disabled={p.stock <= 0} onClick={() => { addToCart(p.id, qty, true); navigate('/checkout'); }}><Icon name="bolt" size={16} filled /> Buy Now</button>
        </>)}
      </div>
    </main>
  );
}
