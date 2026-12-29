import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import api, { probeBackend } from '../api.js';
import { buildViews, catalog, categories as staticCategories, demoTrioIds, OLD_FAKE_BRANDS, OLD_FAKE_NAMES } from '../data/catalog.js';
import { parseSpecifications } from '../data/specs.js';
import { expressById, expressCatalog } from '../data/express.js';

const StoreCtx = createContext(null);

// Legacy cartoon product SVGs (/products/p<id>.svg) must never reach the UI:
// treat them (and empty values) as "no photo" so the catalog photo or the
// neutral ShopKart placeholder is shown instead.
export const cleanImage = (src) => {
  const s = String(src || '').trim();
  return !s || /\/products\/p\d+\.svg($|\?)/.test(s) ? '' : s;
};
export const useStore = () => useContext(StoreCtx);

const load = (key, fallback) => {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
};
const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* ignore */ } };
export const loadLocal = load;
export const saveLocal = save;
// Documented demo admin code (also in project README). Offline registration
// checks it locally; online, the backend validates the code it is configured with.
export const ADMIN_CODE = 'SHOPKART-ADMIN-2026';
export const reviewKey = (productId, r) => `${productId}|${r.author || r.userName || ''}|${r.text || r.comment || ''}`;

// Users registered while the backend was unreachable (incl. role + OTP state).
// Migrates the old 'sk_registered' key used by the previous register flow.
export function loadRegisteredUsers() {
  const cur = load('sk_registered_users', null);
  if (Array.isArray(cur)) return cur;
  const legacy = load('sk_registered', []);
  const migrated = (Array.isArray(legacy) ? legacy : []).map((u) => ({
    id: u.id || `local-${u.email}`, name: u.name, email: u.email, phone: u.phone || '',
    password: u.password, role: (u.role || 'CUSTOMER').toUpperCase(),
    emailVerified: true, active: true, createdAt: u.createdAt || null,
  }));
  if (migrated.length) save('sk_registered_users', migrated);
  return migrated;
}
export const saveRegisteredUsers = (list) => save('sk_registered_users', list);

export const DEMO_USERS = [
  { id: 'demo-admin', name: 'Admin', email: 'admin@shopkart.in', password: 'admin123', role: 'ADMIN', phone: '9000000001', emailVerified: true, active: true, createdAt: null, demo: true },
  { id: 'demo-customer', name: 'ShopKart Customer', email: 'customer@shopkart.in', password: 'customer123', role: 'CUSTOMER', phone: '9876543210', emailVerified: true, active: true, createdAt: null, demo: true },
];
// Admin offline overrides (role/active/deleted) apply to demo + registered users.
export const localUsers = () => {
  const ov = load('sk_admin_user_overrides', {});
  return [...DEMO_USERS, ...loadRegisteredUsers()]
    .filter((u) => !ov[u.email]?.deleted)
    .map((u) => ({ ...u, ...(ov[u.email] || {}) }));
};
const AUTH_OPTS = { timeout: 15000 }; // auth/real OTP sending may be slow; refused connections still fail fast

const apiMsg = (e, fallback) => {
  const d = e?.response?.data;
  if (typeof d === 'string' && d.trim()) return d;
  const errs = d?.errors || d?.fieldErrors;
  const firstErr = Array.isArray(errs) ? (errs[0]?.message || errs[0]?.defaultMessage || errs[0])
    : errs && typeof errs === 'object' ? Object.values(errs)[0] : null;
  return d?.message || d?.error || d?.detail || firstErr || fallback;
};
// Backend unreachable (no response, or gateway 502/503/504 because a
// service is down) => offline demo fallback. Real HTTP errors (400/401/403)
// are surfaced to the user, never masked by local data.
const isNetworkError = (e) => !e?.response || [502, 503, 504].includes(e.response.status);
export const numericId = (v) => (/^\d+$/.test(String(v ?? '')) ? Number(v) : null);
const genOtp = () => String(Math.floor(100000 + Math.random() * 900000));
// ---- OTP channels (EMAIL | PHONE) -------------------------------------
// New backend contract: POST /api/auth/request-otp {channel, identifier, purpose}
// and POST /api/auth/verify-otp {channel, identifier, otp, purpose}; register
// takes verificationChannel. Responses may carry otpMode 'real'|'demo',
// maskedDestination, demoOtp (demo only) and message. Legacy email endpoints
// (/login-otp/*, /resend-otp) are still tried when the new ones 404/405, so
// the old email flow keeps working against an un-updated backend.
export const normalizePhone = (v) => {
  let d = String(v || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return d;
};
export const maskEmail = (em) => {
  const [a, b] = String(em || '').split('@');
  return b ? `${(a || '').slice(0, 2)}•••@${b}` : em;
};
export const maskPhone = (ph) => {
  const d = normalizePhone(ph);
  return d.length >= 4 ? `+91 ••••••${d.slice(-4)}` : ph;
};
export const maskDestination = (channel, identifier) =>
  (channel === 'PHONE' ? maskPhone(identifier) : maskEmail(identifier));
const otpKey = (purpose, channel, identifier) => `${purpose}:${channel}:${identifier}`;
function storePendingOtp(identifier, purpose, channel = 'EMAIL') {
  const otp = genOtp();
  const all = load('sk_pending_otp', {});
  all[otpKey(purpose, channel, identifier)] = { otp, expiresAt: Date.now() + 5 * 60 * 1000 };
  save('sk_pending_otp', all);
  return otp;
}
// Normalise an OTP-send response (new or legacy shape) for the OTP screen.
const otpSendResult = (data, channel, identifier, localOnly = false) => {
  const displayOtp = data?.displayOtp || data?.demoOtp || null;
  const mode = (displayOtp || localOnly) ? 'local' : (data?.otpMode === 'real' ? 'real' : 'local');
  return {
    ok: true, channel, identifier,
    email: channel === 'EMAIL' ? identifier : (data?.email || ''),
    phone: channel === 'PHONE' ? identifier : (data?.phone || ''),
    maskedDestination: data?.maskedDestination || data?.masked_destination || maskDestination(channel, identifier),
    otpMode: mode, displayOtp, localOnly, message: data?.message || null,
  };
};
const isMissingEndpoint = (e) => [404, 405, 410, 501].includes(e?.response?.status);
const sessionUser = (data, fallback = {}) => {
  const u = data?.user || data || {};
  return {
    id: u.id ?? fallback.id ?? null,
    name: u.name || fallback.name || (u.email || fallback.email || '').split('@')[0],
    email: (u.email || fallback.email || '').toLowerCase(),
    role: (u.role || fallback.role || 'CUSTOMER').toUpperCase(),
    phone: u.phone || fallback.phone || '',
    token: data?.token || data?.jwt || fallback.token || null,
  };
};

export const STAGES = ['PLACED', 'CONFIRMED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'];
export const stageLabel = (s) => ({ PLACED: 'Order Placed', CONFIRMED: 'Confirmed', SHIPPED: 'Shipped', OUT_FOR_DELIVERY: 'Out for Delivery', DELIVERED: 'Delivered', CANCELLED: 'Cancelled' }[s] || s);

function seedOrders() {
  const existing = load('sk_orders', null);
  if (existing) return existing;
  const now = Date.now();
  const items = [catalog[2], catalog[19]].map((p) => ({ id: p.id, name: p.name, image: p.image, price: p.price, mrp: p.mrp, qty: 1 }));
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  const seed = [{
    id: 'SK1001', userEmail: 'customer@shopkart.in', items,
    address: { name: 'ShopKart Customer', phone: '9876543210', pincode: '560001', city: 'Bengaluru', state: 'Karnataka', line: '12, MG Road' },
    payment: 'UPI', subtotal: total, delivery: 0, couponDiscount: 0, total,
    status: 'SHIPPED', placedAt: new Date(now - 2 * 864e5).toISOString(),
    history: [
      { stage: 'PLACED', at: new Date(now - 2 * 864e5).toISOString() },
      { stage: 'CONFIRMED', at: new Date(now - 2 * 864e5 + 36e5).toISOString() },
      { stage: 'SHIPPED', at: new Date(now - 864e5).toISOString() },
    ],
    note: 'Track its delivery stages here.',
  }];
  save('sk_orders', seed);
  return seed;
}

function normalizeProduct(p) {
  const id = p.id ?? p.productId;
  const base = catalog.find((c) => String(c.id) === String(id)) || {};
  // Seeded row (id 1-24) still carrying a pre-upgrade placeholder brand/name
  // (backend not yet migrated/restarted): show the real-brand catalog values.
  // Admin-added products (id > 24, no catalog base) and admin edits using a
  // real brand pass through untouched, incl. their price.
  const staleSeed = base.id != null && (OLD_FAKE_BRANDS.includes(String(p.brand || '').trim().toLowerCase())
    || OLD_FAKE_NAMES.includes(String(p.name || p.title || '').trim()));
  if (staleSeed) {
    p = { ...p, name: base.name, brand: base.brand, price: base.price, mrp: base.mrp,
      highlights: base.highlights, description: base.description };
  }
  const out = {
    ...base, ...p, id,
    name: p.name || p.title || base.name || 'Product',
    category: p.category || base.category || 'Electronics',
    brand: p.brand || base.brand || 'ShopKart',
    price: Number(p.price ?? base.price ?? 0),
    mrp: Number(p.mrp ?? p.originalPrice ?? base.mrp ?? p.price ?? 0),
    rating: Number(p.rating ?? base.rating ?? 4.2),
    ratingCount: Number(p.ratingCount ?? p.ratings ?? base.ratingCount ?? 100),
    stock: Number(p.stock ?? p.inventory ?? base.stock ?? 50),
    // Seeded products (ids 1-24) always use the verified catalog photo:
    // older backend rows can carry dark/mismatched image URLs that made
    // cards look broken. Admin-added products keep their own photo.
    image: base.image || cleanImage(p.image || p.imageUrl) || '',
    // Backend stores one imageUrl and no gallery: reuse the bundled views
    // when it is the same photo, otherwise derive views from that single
    // photo (transform fallback) so admin-added products still rotate.
    gallery: undefined, views: undefined,
    assured: p.assured ?? base.assured ?? Number(p.rating ?? base.rating ?? 0) >= 4.3,
    seller: p.seller || base.seller || 'ShopKart Retail',
    highlights: Array.isArray(p.highlights) ? p.highlights
      : typeof p.highlights === 'string' && p.highlights.trim() ? p.highlights.split(',').map((h) => h.trim()).filter(Boolean)
      : (base.highlights || ['Quality assured by ShopKart']),
    description: p.description || base.description || '',
    // Specifications: stored JSON from the backend/admin wins; otherwise the
    // bundled full specs for seeded products 1-24 (existing DB rows that
    // predate the specifications column still show complete specs).
    specifications: parseSpecifications(p.specifications) || base.specifications || null,
    about: p.about || base.about || '',
    reviews: Array.isArray(p.reviews) ? p.reviews : (base.reviews || []),
    badge: p.badge || base.badge || null,
  };
  const samePhoto = base.image && out.image === base.image;
  out.views = samePhoto && base.views ? base.views
    : buildViews({ id: samePhoto ? id : null, image: out.image, category: out.category });
  out.gallery = out.views;
  return out;
}

// Backend order -> local order shape used by Orders/OrderDetail/Admin.
export function normalizeOrder(o, fallbackEmail = '') {
  const items = (o.items || []).map((i) => ({
    id: i.productId ?? i.id, name: i.productName || i.name || 'Product',
    image: i.imageUrl || i.image || '', price: Number(i.price || 0),
    mrp: Number(i.mrp || i.price || 0), qty: Number(i.quantity ?? i.qty ?? 1),
  }));
  const total = Number(o.totalAmount ?? o.total ?? items.reduce((sum, i) => sum + i.price * i.qty, 0));
  const status = String(o.status || 'PLACED').toUpperCase();
  return {
    id: String(o.id ?? o.orderId), orderNumber: o.orderNumber || null,
    userEmail: (o.email || o.userEmail || fallbackEmail || '').toLowerCase(),
    items,
    address: o.address && typeof o.address === 'object' ? o.address : {
      name: o.customerName || '', phone: o.phone || '', pincode: o.pincode || '',
      city: o.city || '', state: o.state || '', line: typeof o.address === 'string' ? o.address : '',
    },
    payment: o.paymentMethod || o.payment || 'UPI',
    subtotal: Number(o.subtotal ?? total), delivery: Number(o.delivery ?? 0),
    couponDiscount: Number(o.couponDiscount ?? 0), couponCode: o.couponCode || '',
    total, status,
    paymentStatus: o.paymentStatus || o.payment_status || null,
    paymentId: o.paymentId || null, transactionId: o.transactionId || null,
    placedAt: o.createdAt || o.placedAt || new Date().toISOString(),
    history: o.history || [{ stage: status, at: o.createdAt || o.placedAt || new Date().toISOString() }],
    backendSynced: true,
  };
}

// Cheap change signatures so live refreshes only re-render when something
// the customer can see actually changed (no flicker on every poll).
const productSignature = (list) => list.map((x) =>
  [x.id, x.stock, x.price, x.mrp, x.name, x.image].join(':')).join('|');
const orderSignature = (list) => list.map((x) =>
  [x.id, x.status, x.total, x.paymentStatus || '', (x.items || []).length].join(':')).join('|');

// ShopKart Express items always ride along with the main catalogue so cart,
// wishlist, search and product pages work for grocery exactly like the rest,
// whether or not the backend product API is reachable.
const withExpress = (list) => {
  const ids = new Set(list.map((x) => String(x.id)));
  return [...list, ...expressCatalog.filter((x) => !ids.has(String(x.id)))];
};

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() => withExpress(catalog));
  const [online, setOnline] = useState(null); // null=checking, true, false
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [user, setUser] = useState(() => load('sk_user', null));
  const [cart, setCart] = useState(() => load('sk_cart', [])); // [{id,qty}]
  const [wishlist, setWishlist] = useState(() => load('sk_wishlist', [])); // [id]
  const [orders, setOrders] = useState(seedOrders);
  const [categoriesList, setCategoriesList] = useState(() => {
    const savedCats = load('sk_categories', null);
    return Array.isArray(savedCats) && savedCats.length ? savedCats : staticCategories.map((name) => ({ id: name, name }));
  });
  const [recent, setRecent] = useState(() => load('sk_recent', [])); // product ids, newest first
  const [location, setLocationState] = useState(() => (load('sk_location_set', false) ? load('sk_location', null) : null));
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);
  const userRef = useRef(user);
  const ordersRef = useRef(orders);
  const productsRef = useRef(products);
  const ordersLivePrimed = useRef(false); // first live fetch sets the baseline, no toast
  useEffect(() => { userRef.current = user; }, [user]);
  useEffect(() => { ordersRef.current = orders; }, [orders]);
  useEffect(() => { productsRef.current = products; }, [products]);

  const toast = useCallback((msg, type = 'success') => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  useEffect(() => save('sk_cart', cart), [cart]);
  useEffect(() => save('sk_wishlist', wishlist), [wishlist]);
  useEffect(() => save('sk_orders', orders), [orders]);
  useEffect(() => { if (user) save('sk_user', user); else localStorage.removeItem('sk_user'); }, [user]);
  useEffect(() => save('sk_recent', recent), [recent]);
  const markViewed = useCallback((id) => {
    setRecent((r) => [id, ...r.filter((x) => String(x) !== String(id))].slice(0, 12));
  }, []);
  const setLocation = useCallback((loc) => {
    setLocationState(loc); save('sk_location', loc); save('sk_location_set', true);
  }, []);

  // Probe the backend on load with retries (services may still be starting),
  // then keep re-checking while unreachable so the UI flips to live data as
  // soon as the gateway/services come up — no page reload needed.
  const onlineRef = useRef(null);
  useEffect(() => {
    let cancelled = false;
    let timer = null;
    const applyOnline = (v) => { onlineRef.current = v; setOnline(v); };
    const loadRemote = async (attempt = 0) => {
      const { online: up, products: data } = await probeBackend();
      if (cancelled) return;
      if (up) {
        applyOnline(true);
        const list = Array.isArray(data) ? data : (data?.products || data?.content || []);
        if (list.length) setProducts(withExpress(list.map(normalizeProduct)));
        setLoadingProducts(false);
        try {
          const { data: catData } = await api.get('/api/categories');
          const cats = (Array.isArray(catData) ? catData : catData.categories || catData.content || [])
            .map((c) => (typeof c === 'string' ? { id: c, name: c } : { id: c.id ?? c.name, name: c.name })).filter((c) => c.name);
          if (!cancelled && cats.length) setCategoriesList(cats);
        } catch { /* keep local/static categories */ }
        if (!list.length && !cancelled) timer = setTimeout(() => loadRemote(0), 15000);
        return;
      }
      if (attempt < 2) { timer = setTimeout(() => loadRemote(attempt + 1), attempt === 0 ? 900 : 1800); return; }
      applyOnline(false);
      setLoadingProducts(false);
      timer = setTimeout(() => loadRemote(0), 20000);
    };
    loadRemote();
    const onFocus = () => { if (onlineRef.current === false) loadRemote(2); };
    window.addEventListener('focus', onFocus);
    return () => { cancelled = true; clearTimeout(timer); window.removeEventListener('focus', onFocus); };
  }, []);

  const productById = useCallback((id) => products.find((p) => String(p.id) === String(id)) || expressById[String(id)], [products]);

  // API mirror: local state updates instantly; when the backend is up and
  // the user is a real backend account (numeric id) the same change is
  // written through the real API. Cart/wishlist row ids returned by the
  // backend are remembered because its DELETE/PUT take the row id.
  const mirror = useCallback((fn) => { if (online && user) fn().catch(() => {}); }, [online, user]);
  const remoteIds = useCallback((key) => load(key, {}), []);
  const rememberRemoteId = useCallback((key, productId, rowId) => {
    if (rowId == null) return;
    const all = load(key, {}); all[String(productId)] = rowId; save(key, all);
  }, []);
  const forgetRemoteId = useCallback((key, productId) => {
    const all = load(key, {}); delete all[String(productId)]; save(key, all);
  }, []);

  // When backend + real account: pull cart, wishlist and orders from the
  // API and merge with anything added locally as a guest.
  const syncedFor = useRef(null);
  useEffect(() => {
    const uid = numericId(user?.id);
    if (!online || !uid || syncedFor.current === uid) return;
    syncedFor.current = uid;
    (async () => {
      try {
        const { data } = await api.get(`/api/cart/${uid}`);
        const rows = Array.isArray(data) ? data : [];
        rows.forEach((r) => rememberRemoteId('sk_remote_cart', r.productId, r.id));
        if (rows.length) setCart((local) => {
          const merged = new Map(local.map((i) => [String(i.id), { ...i }]));
          rows.forEach((r) => {
            const cur = merged.get(String(r.productId));
            merged.set(String(r.productId), { id: r.productId, qty: Math.max(cur?.qty || 0, r.quantity || 1) });
          });
          return [...merged.values()];
        });
      } catch { /* keep local cart */ }
      try {
        const { data } = await api.get(`/api/wishlist/${uid}`);
        const rows = Array.isArray(data) ? data : [];
        rows.forEach((r) => rememberRemoteId('sk_remote_wishlist', r.productId, r.id));
        if (rows.length) setWishlist((local) => [...new Set([...local, ...rows.map((r) => r.productId)])]);
      } catch { /* keep local wishlist */ }
      try {
        const url = user.role === 'ADMIN' ? '/api/orders' : `/api/orders/user/${uid}`;
        const { data } = await api.get(url);
        const rows = (Array.isArray(data) ? data : []).map((o) => normalizeOrder(o, user.email));
        if (rows.length) setOrders((local) => {
          const byId = new Map(local.map((o) => [String(o.id), o]));
          rows.forEach((o) => byId.set(String(o.id), { ...byId.get(String(o.id)), ...o,
            history: byId.get(String(o.id))?.history?.length > 1 ? byId.get(String(o.id)).history : o.history }));
          return [...byId.values()].sort((x, y) => new Date(y.placedAt) - new Date(x.placedAt));
        });
      } catch { /* keep local orders */ }
    })();
  }, [online, user, rememberRemoteId]);

  // ---- Live updates -----------------------------------------------------
  // Lightweight refreshes used by the orders/tracking pages (every 10s,
  // paused while the tab is hidden) and the product listing/detail pages
  // (on focus + a slower interval) so stock, prices and delivery stages
  // update without a page reload. State is only replaced when the visible
  // data actually changed, so the cart badge and lists never flicker.
  const refreshProducts = useCallback(async () => {
    if (onlineRef.current === false) return false;
    try {
      const { data } = await api.get('/api/products', { timeout: 6000 });
      const list = (Array.isArray(data) ? data : (data?.products || data?.content || []))
        .map(normalizeProduct);
      if (!list.length) return false;
      onlineRef.current = true; setOnline(true);
      const merged = withExpress(list);
      if (productSignature(merged) !== productSignature(productsRef.current)) setProducts(merged);
      return true;
    } catch (e) {
      if (isNetworkError(e)) { onlineRef.current = false; setOnline(false); }
      return false;
    }
  }, []);

  const refreshOrders = useCallback(async () => {
    const u = userRef.current;
    const uid = numericId(u?.id);
    if (onlineRef.current === false || !u || !uid) return { ok: false };
    try {
      const url = u.role === 'ADMIN' ? '/api/orders' : `/api/orders/user/${uid}`;
      const { data } = await api.get(url, { timeout: 6000 });
      const rows = (Array.isArray(data) ? data : []).map((o) => normalizeOrder(o, u.email));
      onlineRef.current = true; setOnline(true);
      const local = ordersRef.current;
      const byId = new Map(local.map((o) => [String(o.id), o]));
      const stageChanges = [];
      rows.forEach((o) => {
        const prev = byId.get(String(o.id));
        if (prev && prev.status !== o.status) stageChanges.push({ id: o.id, status: o.status });
        // Keep the richer local timeline; append the new stage when the
        // backend only reports the current status.
        let history = o.history;
        if (prev?.history?.length > 1 || (prev && prev.status !== o.status)) {
          history = [...(prev.history || [])];
          if (!history.some((h) => h.stage === o.status)) {
            history.push({ stage: o.status, at: new Date().toISOString() });
          }
        } else if (prev?.history?.length) history = prev.history;
        byId.set(String(o.id), {
          ...prev, ...o, history,
          payment: prev?.payment || o.payment,
          paymentId: o.paymentId || prev?.paymentId || null,
          transactionId: o.transactionId || prev?.transactionId || null,
          paymentStatus: o.paymentStatus || prev?.paymentStatus || null,
          address: o.address?.line ? o.address : (prev?.address || o.address),
          items: o.items?.length ? o.items : (prev?.items || []),
        });
      });
      const merged = [...byId.values()]
        .sort((x, y) => new Date(y.placedAt) - new Date(x.placedAt));
      if (orderSignature(merged) !== orderSignature(local)) setOrders(merged);
      // Toast on a delivery-stage change, but not for the first fetch of
      // the session (that one only establishes the baseline).
      if (ordersLivePrimed.current) {
        stageChanges.forEach(({ id, status }) =>
          toast(`Order ${id} update: ${stageLabel(status)}`, 'info'));
      }
      ordersLivePrimed.current = true;
      return { ok: true, at: new Date(), changed: stageChanges.length > 0 };
    } catch (e) {
      if (isNetworkError(e)) { onlineRef.current = false; setOnline(false); }
      return { ok: false };
    }
  }, [toast]);

  const productPayload = useCallback((id) => {
    const prod = products.find((x) => String(x.id) === String(id)) || expressById[String(id)] || {};
    return { productName: prod.name || 'Product', price: Number(prod.price || 0),
      mrp: Number(prod.mrp || prod.price || 0), imageUrl: prod.image || '' };
  }, [products]);

  const addToCart = useCallback((id, qty = 1, silent = false) => {
    if (user?.role === 'ADMIN') return; // admins manage the store, they don't shop
    setCart((c) => {
      const found = c.find((i) => String(i.id) === String(id));
      return found ? c.map((i) => (String(i.id) === String(id) ? { ...i, qty: i.qty + qty } : i)) : [...c, { id, qty }];
    });
    const uid = numericId(user?.id);
    if (online && uid && numericId(id)) {
      api.post('/api/cart', { userId: uid, productId: numericId(id), quantity: qty, ...productPayload(id) })
        .then(({ data }) => rememberRemoteId('sk_remote_cart', id, data?.id)).catch(() => {});
    }
    if (!silent) toast('Added to cart');
  }, [online, user, productPayload, rememberRemoteId, toast]);

  const setQty = useCallback((id, qty) => {
    setCart((c) => (qty <= 0 ? c.filter((i) => String(i.id) !== String(id)) : c.map((i) => (String(i.id) === String(id) ? { ...i, qty } : i))));
    const rowId = remoteIds('sk_remote_cart')[String(id)];
    if (online && rowId) {
      if (qty <= 0) { api.delete(`/api/cart/${rowId}`).catch(() => {}); forgetRemoteId('sk_remote_cart', id); }
      else api.put(`/api/cart/${rowId}`, { quantity: qty }).catch(() => {});
    }
  }, [online, remoteIds, forgetRemoteId]);
  const removeFromCart = useCallback((id) => {
    setCart((c) => c.filter((i) => String(i.id) !== String(id))); toast('Removed from cart', 'info');
    const rowId = remoteIds('sk_remote_cart')[String(id)];
    if (online && rowId) { api.delete(`/api/cart/${rowId}`).catch(() => {}); forgetRemoteId('sk_remote_cart', id); }
  }, [online, remoteIds, forgetRemoteId, toast]);
  const clearCart = useCallback(() => {
    setCart([]);
    const uid = numericId(user?.id);
    if (online && uid) { api.delete(`/api/cart/user/${uid}`).catch(() => {}); save('sk_remote_cart', {}); }
  }, [online, user]);

  const toggleWishlist = useCallback((id) => {
    if (user?.role === 'ADMIN') return;
    const has = wishlist.some((x) => String(x) === String(id));
    setWishlist((w) => (has ? w.filter((x) => String(x) !== String(id)) : [...w, id]));
    toast(has ? 'Removed from wishlist' : 'Saved to wishlist', 'info');
    const uid = numericId(user?.id);
    if (online && uid && numericId(id)) {
      if (has) {
        const rowId = remoteIds('sk_remote_wishlist')[String(id)];
        if (rowId) { api.delete(`/api/wishlist/${rowId}`).catch(() => {}); forgetRemoteId('sk_remote_wishlist', id); }
      } else {
        api.post('/api/wishlist', { userId: uid, productId: numericId(id), ...productPayload(id) })
          .then(({ data }) => rememberRemoteId('sk_remote_wishlist', id, data?.id)).catch(() => {});
      }
    }
  }, [wishlist, online, user, productPayload, remoteIds, rememberRemoteId, forgetRemoteId, toast]);
  const inWishlist = useCallback((id) => wishlist.some((x) => String(x) === String(id)), [wishlist]);

  const addDemoTrio = useCallback(() => {
    demoTrioIds.forEach((id) => addToCart(id, 1, true));
    toast('3 products added to cart');
  }, [addToCart, toast]);

  const cartDetailed = useMemo(() => cart.map((i) => ({ ...i, product: productById(i.id) })).filter((i) => i.product), [cart, productById]);
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  const startSession = useCallback((u, msg) => {
    setUser(u);
    toast(msg || `Welcome, ${u.name}!`);
    return { ok: true, user: u };
  }, [toast]);

  // Local (offline/demo) credential check. Returns {user} or {error, needsVerify}.
  const localLoginCheck = useCallback((em, password) => {
    const found = localUsers().find((u) => u.email === em);
    if (!found || found.password !== password) return { error: 'Invalid email or password. Please check your details and try again.' };
    if (found.active === false) return { error: 'This account has been deactivated by the admin. Please contact support.' };
    if (found.emailVerified === false && found.phoneVerified !== true && found.verified !== true) return { error: 'Please verify your account with the OTP sent to you before logging in.', needsVerify: true, email: em, phone: found.phone || '' };
    return { user: sessionUser({}, found) };
  }, []);

  const login = useCallback(async (email, password) => {
    const em = email.trim().toLowerCase();
    try {
      const { data } = await api.post('/api/auth/login', { email: em, password }, AUTH_OPTS);
      setOnline(true);
      return startSession(sessionUser(data, { email: em }), `Welcome back, ${sessionUser(data, { email: em }).name}!`);
    } catch (e) {
      const msg = apiMsg(e, '');
      if (e?.response?.status === 403 && /verify/i.test(msg)) {
        return { ok: false, needsVerify: true, email: em, error: msg || 'Please verify your account with OTP before logging in.' };
      }
      // Only when the backend is unreachable do we fall back to local /
      // demo accounts (labelled offline demo). A real backend rejection
      // (wrong password etc.) is shown as-is.
      if (!isNetworkError(e)) return { ok: false, error: msg || 'Login failed. Please check your email and password.' };
      const local = localLoginCheck(em, password);
      if (local.user) { setOnline(false); return startSession(local.user, `Welcome, ${local.user.name}!`); }
      if (local.needsVerify) return { ok: false, needsVerify: true, email: em, phone: local.phone || '', error: local.error };
      return { ok: false, error: local.error };
    }
  }, [startSession, localLoginCheck]);

  // Register (customer or admin) -> OTP verification step on the chosen
  // channel (verificationChannel: 'EMAIL' | 'PHONE'). Online: backend sends
  // the OTP (real email/SMS when configured; demoOtp only in demo mode).
  // Offline: account stored in sk_registered_users + locally generated OTP.
  const registerAccount = useCallback(async ({ name, email, phone = '', password, role = 'CUSTOMER', adminCode = '', verificationChannel = 'EMAIL' }) => {
    const em = email.trim().toLowerCase();
    const ph = normalizePhone(phone);
    const r = role.toUpperCase();
    const channel = verificationChannel === 'PHONE' ? 'PHONE' : 'EMAIL';
    const identifier = channel === 'PHONE' ? ph : em;
    try {
      const { data } = await api.post('/api/auth/register', {
        name, email: em, phone: ph, password, role: r, verificationChannel: channel, channel,
        adminCode: r === 'ADMIN' ? adminCode : undefined,
      }, AUTH_OPTS);
      setOnline(true);
      return { ...otpSendResult(data, channel, identifier), role: (data?.role || r).toUpperCase() };
    } catch (e) {
      if (!isNetworkError(e)) return { ok: false, error: apiMsg(e, 'Registration failed. Please check your details and try again.') };
      // Offline demo registration (admin code still enforced locally)
      if (r === 'ADMIN' && adminCode.trim() !== ADMIN_CODE) return { ok: false, error: 'Invalid admin secret code. Please ask the store owner for the admin code.' };
      const registered = loadRegisteredUsers();
      const existing = [...DEMO_USERS, ...registered].find((u) => u.email === em);
      if (existing && existing.emailVerified !== false) return { ok: false, error: 'Account already exists. Please login.' };
      if (ph && [...DEMO_USERS, ...registered].some((u) => u.email !== em && normalizePhone(u.phone) === ph)) {
        return { ok: false, error: 'This phone number is already registered with another account.' };
      }
      const record = {
        id: existing?.id || `local-${Date.now()}`, name, email: em, phone: ph, password, role: r,
        emailVerified: false, phoneVerified: false, verified: false, verificationChannel: channel,
        active: true, createdAt: existing?.createdAt || new Date().toISOString(),
      };
      saveRegisteredUsers(existing ? registered.map((u) => (u.email === em ? record : u)) : [...registered, record]);
      const otp = storePendingOtp(identifier, 'REGISTER', channel);
      return { ...otpSendResult({ displayOtp: otp }, channel, identifier, true), role: r };
    }
  }, []);

  const findLocalByChannel = useCallback((channel, identifier) => (channel === 'PHONE'
    ? localUsers().find((u) => normalizePhone(u.phone) === identifier)
    : localUsers().find((u) => u.email === identifier)), []);

  // Request / resend an OTP on either channel. purpose: 'REGISTER' | 'LOGIN'.
  const requestOtp = useCallback(async ({ channel = 'EMAIL', identifier, email, phone, purpose = 'LOGIN' }) => {
    const ch = channel === 'PHONE' ? 'PHONE' : 'EMAIL';
    const idf = ch === 'PHONE' ? normalizePhone(identifier || phone) : String(identifier || email || '').trim().toLowerCase();
    // New /request-otp first (real email/SMS); on an un-updated backend it
    // 404s without sending anything, so falling back to the legacy email
    // endpoint cannot double-send. Phone is new-endpoint only.
    const attempts = [
      { url: '/api/auth/request-otp',
        body: { channel: ch, identifier: idf, purpose, ...(ch === 'EMAIL' ? { email: idf } : { phone: idf }) } },
      ...(ch === 'EMAIL' ? [{ url: purpose === 'LOGIN' ? '/api/auth/login-otp/request' : '/api/auth/resend-otp',
        body: purpose === 'LOGIN' ? { email: idf } : { email: idf, purpose } }] : []),
    ];
    for (let i = 0; i < attempts.length; i += 1) {
      try {
        const { data } = await api.post(attempts[i].url, attempts[i].body, AUTH_OPTS);
        setOnline(true);
        return otpSendResult(data, ch, idf);
      } catch (e) {
        if (isMissingEndpoint(e) && i < attempts.length - 1) continue; // try next endpoint
        if (!isNetworkError(e) && !isMissingEndpoint(e)) {
          return { ok: false, error: apiMsg(e, ch === 'PHONE'
            ? 'Could not send OTP to this phone number. Check the number and try again.'
            : 'Could not send OTP. Please try again.') };
        }
        break; // backend unreachable (or no OTP endpoint): offline demo below
      }
    }
    // Offline demo: simulate the chosen channel locally (labelled demo).
    const found = findLocalByChannel(ch, idf);
    if (!found) return { ok: false, error: ch === 'PHONE'
      ? 'No account found with this phone number. Please register first.'
      : 'No account found with this email. Please register first.' };
    if (found.active === false) return { ok: false, error: 'This account has been deactivated by the admin.' };
    const otp = storePendingOtp(idf, purpose, ch);
    return otpSendResult({ displayOtp: otp }, ch, idf, true);
  }, [findLocalByChannel]);

  // Verify an OTP on either channel. purpose: 'REGISTER' | 'LOGIN'.
  const verifyOtp = useCallback(async ({ channel = 'EMAIL', identifier, email, phone, otp, purpose = 'REGISTER' }) => {
    const ch = channel === 'PHONE' ? 'PHONE' : 'EMAIL';
    const idf = ch === 'PHONE' ? normalizePhone(identifier || phone) : String(identifier || email || '').trim().toLowerCase();
    const code = String(otp || '').trim();
    // Email LOGIN verify: legacy first — /verify-otp already existed on the
    // old backend (register), so a LOGIN purpose there could 400 ambiguously
    // vs a wrong OTP. If legacy is removed (404), fall through to /verify-otp.
    const attempts = (ch === 'EMAIL' && purpose === 'LOGIN')
      ? [{ url: '/api/auth/login-otp/verify', body: { email: idf, otp: code } },
         { url: '/api/auth/verify-otp', body: { channel: ch, identifier: idf, otp: code, purpose, email: idf } }]
      : [{ url: '/api/auth/verify-otp',
           body: { channel: ch, identifier: idf, otp: code, purpose,
             ...(ch === 'EMAIL' ? { email: idf } : { phone: idf }) } }];
    for (let i = 0; i < attempts.length; i += 1) {
      try {
        const { data } = await api.post(attempts[i].url, attempts[i].body, AUTH_OPTS);
        setOnline(true);
        const u = sessionUser(data, { email: ch === 'EMAIL' ? idf : '', phone: ch === 'PHONE' ? idf : '' });
        return startSession(u, purpose === 'REGISTER' ? `Verified. Welcome to ShopKart, ${u.name}!` : `Welcome back, ${u.name}!`);
      } catch (e) {
        if (isMissingEndpoint(e) && i < attempts.length - 1) continue;
        if (!isNetworkError(e) && !isMissingEndpoint(e)) {
          return { ok: false, error: apiMsg(e, 'Invalid or expired OTP. Please try again or resend a new OTP.') };
        }
        break; // backend unreachable: offline demo below
      }
    }
    // Offline demo verification (incl. legacy email-only pending keys).
    const all = load('sk_pending_otp', {});
    const key = otpKey(purpose, ch, idf);
    const pending = all[key] || (ch === 'EMAIL' ? all[`${purpose}:${idf}`] : null);
    const dest = ch === 'PHONE' ? 'phone number' : 'email';
    if (!pending) return { ok: false, error: `No OTP found for this ${dest} (it may have expired). Tap "Resend OTP" to get a new one.` };
    if (Date.now() > pending.expiresAt) return { ok: false, error: 'This OTP has expired. Tap "Resend OTP" to get a new one.' };
    if (code !== pending.otp) return { ok: false, error: 'Wrong OTP. Please check the 6-digit code and try again.' };
    delete all[key]; delete all[`${purpose}:${idf}`]; save('sk_pending_otp', all);
    const registered = loadRegisteredUsers();
    let found = findLocalByChannel(ch, idf);
    if (!found) return { ok: false, error: 'Account not found. Please register first.' };
    if (found.active === false) return { ok: false, error: 'This account has been deactivated by the admin.' };
    if (!found.demo) {
      found = { ...found, verified: true, ...(ch === 'PHONE' ? { phoneVerified: true } : { emailVerified: true }) };
      saveRegisteredUsers(registered.map((u) => (u.email === found.email ? found : u)));
    }
    return startSession(sessionUser({}, found), purpose === 'REGISTER' ? `Verified. Welcome to ShopKart, ${found.name}!` : `Welcome back, ${found.name}!`);
  }, [startSession, findLocalByChannel]);

  const resendOtp = useCallback((args) => requestOtp({ purpose: 'REGISTER', ...args }), [requestOtp]);
  // Accepts requestLoginOtp(email) (legacy) or requestLoginOtp({channel, identifier}).
  const requestLoginOtp = useCallback((arg) => requestOtp(
    typeof arg === 'string' ? { channel: 'EMAIL', identifier: arg, purpose: 'LOGIN' } : { purpose: 'LOGIN', ...arg }), [requestOtp]);

  // Back-compat wrapper (older callers): register then auto-verify is no
  // longer possible, so this just starts the OTP flow.
  const register = useCallback((name, email, password) => registerAccount({ name, email, password }), [registerAccount]);

  const logout = useCallback(() => { syncedFor.current = null; ordersLivePrimed.current = false; setUser(null); toast('Logged out. See you soon!', 'info'); }, [toast]);

  // Place order. Backend up + real account: POST /api/orders with the
  // backend's exact shape (order-service then reduces inventory and
  // creates the delivery shipment), then POST /api/payments for prepaid
  // methods. COD has no payment record until delivery. Backend down (or
  // offline demo account): local order, clearly flagged backendSynced=false.
  // A real HTTP error from the backend is thrown, not silently faked.
  const placeOrder = useCallback(async (draft) => {
    const uid = numericId(user?.id);
    let apiOrder = null; let paymentInfo = null;
    if (online && uid) {
      const payload = {
        userId: uid,
        customerName: draft.address?.name || user.name,
        email: user.email,
        customerEmail: draft.customerEmail || user.email,
        phone: draft.address?.phone || '',
        address: draft.address?.line || '',
        city: draft.address?.city || '',
        pincode: draft.address?.pincode || '',
        paymentMethod: draft.paymentMethod || draft.payment || 'UPI',
        totalAmount: draft.total,
        items: draft.items.map((i) => ({
          productId: numericId(i.id), productName: i.name, price: i.price,
          quantity: i.qty, imageUrl: i.image || '',
        })),
      };
      const { data } = await api.post('/api/orders', payload); // throws on HTTP error
      apiOrder = data;
      const method = (draft.paymentMethod || '').toUpperCase();
      // Razorpay payments are recorded by /api/payments/razorpay/verify
      // (signature check) instead of the plain payment create.
      if ((method === 'UPI' || method === 'CARD') && !draft.skipPaymentRecord) {
        try {
          const { data: pay } = await api.post('/api/payments', {
            orderId: data.id, userId: uid, amount: draft.total, method,
            upiId: draft.upiId || undefined, cardNumber: draft.cardNumber || undefined,
            // Payment OTP already verified before the order was placed;
            // a locally simulated OTP (server unreachable) is not sent.
            otpVerificationId: draft.otpVerificationId
              && !String(draft.otpVerificationId).startsWith('local-')
              ? draft.otpVerificationId : undefined,
            customerEmail: draft.customerEmail || user.email,
          });
          paymentInfo = pay;
          if (String(pay?.status).toUpperCase() === 'FAILED') {
            toast('Payment declined by bank — order kept as unpaid, please retry payment from My Orders', 'error');
          }
        } catch (payErr) { toast(`Order placed, but payment could not be recorded: ${apiMsg(payErr, 'server error')}`, 'error'); }
      }
    }
    const order = {
      ...draft,
      id: apiOrder ? String(apiOrder.id) : `SK${Date.now().toString().slice(-8)}`,
      orderNumber: apiOrder?.orderNumber || null,
      backendSynced: !!apiOrder,
      paymentId: paymentInfo?.id || draft.paymentId || null,
      transactionId: paymentInfo?.transactionId || draft.transactionId || null,
      paymentStatus: paymentInfo?.status
        || draft.paymentStatus
        || ((draft.paymentMethod || '').toUpperCase() === 'COD' ? 'PENDING' : 'PAID'),
      userEmail: user?.email || draft.address?.email || 'guest@shopkart.in',
      status: 'PLACED',
      placedAt: new Date().toISOString(),
      history: [{ stage: 'PLACED', at: new Date().toISOString() }],
    };
    // never persist payment secrets or one-time verification ids
    delete order.cardNumber; delete order.upiId;
    delete order.otpVerificationId; delete order.skipPaymentRecord;
    setOrders((o) => [order, ...o]);
    clearCart();
    return order;
  }, [online, user, clearCart, toast]);

  // ---- Payment OTP (bank-style, for UPI / Card checkout) ----------------
  // POST /api/payments/otp/request {userId, channel, destination, amount,
  // method} -> {verificationId, message, otpMode, maskedDestination,
  // expiresInMinutes, demoOtp?}; POST /api/payments/otp/verify
  // {verificationId, otp} -> {verified:true} or 400 {message}.
  // When the backend is unreachable (or the account only exists on this
  // device) the OTP is simulated locally and shown in the professional
  // on-screen banner, exactly like the auth OTP flow, so checkout still
  // completes. A real backend rejection is surfaced, never masked.
  const localPaymentOtp = useCallback(({ channel, destination, amount, method }) => {
    const otp = genOtp();
    const verificationId = `local-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
    save('sk_pending_payment_otp', {
      verificationId, otp, channel, destination, amount, method,
      expiresAt: Date.now() + 5 * 60 * 1000, attempts: 0,
    });
    return {
      ok: true, verificationId, channel, destination,
      maskedDestination: maskDestination(channel, destination),
      otpMode: 'local', displayOtp: otp, localOnly: true,
      message: null, expiresInMinutes: 5,
    };
  }, []);

  const requestPaymentOtp = useCallback(async ({ channel = 'EMAIL', destination, amount, method }) => {
    const ch = channel === 'PHONE' ? 'PHONE' : 'EMAIL';
    const dest = ch === 'PHONE'
      ? normalizePhone(destination)
      : String(destination || '').trim().toLowerCase();
    const uid = numericId(userRef.current?.id);
    if (onlineRef.current !== false && uid) {
      try {
        const { data } = await api.post('/api/payments/otp/request', {
          userId: uid, channel: ch, destination: dest, amount, method,
        }, AUTH_OPTS);
        onlineRef.current = true; setOnline(true);
        return {
          ok: true, verificationId: data?.verificationId, channel: ch, destination: dest,
          maskedDestination: data?.maskedDestination || maskDestination(ch, dest),
          otpMode: data?.otpMode || (data?.demoOtp ? 'demo' : 'real'),
          displayOtp: data?.demoOtp || data?.displayOtp || null,
          localOnly: false, message: data?.message || null,
          expiresInMinutes: Number(data?.expiresInMinutes || 5),
        };
      } catch (e) {
        if (!isNetworkError(e) && !isMissingEndpoint(e)) {
          return { ok: false, error: apiMsg(e, 'Could not send the payment OTP. Please check your details and try again.') };
        }
        // Backend down / endpoint not available yet: local simulation below.
        if (isNetworkError(e)) { onlineRef.current = false; setOnline(false); }
      }
    }
    return localPaymentOtp({ channel: ch, destination: dest, amount, method });
  }, [localPaymentOtp]);

  const verifyPaymentOtp = useCallback(async ({ verificationId, otp }) => {
    const code = String(otp || '').trim();
    if (String(verificationId || '').startsWith('local-')) {
      const pending = load('sk_pending_payment_otp', null);
      if (!pending || pending.verificationId !== verificationId) {
        return { ok: false, error: 'This OTP is no longer valid. Please resend a new OTP.' };
      }
      if (Date.now() > pending.expiresAt) {
        return { ok: false, error: 'This OTP has expired. Please resend a new OTP.' };
      }
      if (code !== pending.otp) {
        save('sk_pending_payment_otp', { ...pending, attempts: (pending.attempts || 0) + 1 });
        return { ok: false, error: 'Incorrect OTP. Please check the 6-digit code and try again.' };
      }
      localStorage.removeItem('sk_pending_payment_otp');
      return { ok: true, verified: true };
    }
    try {
      const { data } = await api.post('/api/payments/otp/verify',
        { verificationId, otp: code }, AUTH_OPTS);
      if (data?.verified === false) {
        return { ok: false, error: data?.message || 'Incorrect OTP. Please try again.' };
      }
      return { ok: true, verified: true };
    } catch (e) {
      if (isNetworkError(e)) {
        // Not a wrong OTP: let the customer retry the same code.
        return { ok: false, retryable: true, error: 'Connection lost while verifying. Please check your connection and try again with the same OTP.' };
      }
      return { ok: false, error: apiMsg(e, 'Incorrect or expired OTP. Please try again or resend a new OTP.') };
    }
  }, []);

  // ---- Razorpay gateway ---------------------------------------------------
  // The key id always comes from the backend (gateway config / order
  // response); nothing is hardcoded in the frontend.
  const getGatewayConfig = useCallback(async () => {
    try {
      const { data } = await api.get('/api/payments/gateway/config', { timeout: 6000 });
      return {
        razorpayEnabled: !!(data?.razorpayEnabled && (data?.keyId || data?.key_id)),
        keyId: data?.keyId || data?.key_id || null,
        mode: data?.mode || null,
      };
    } catch {
      return { razorpayEnabled: false, keyId: null, mode: null };
    }
  }, []);

  const createRazorpayOrder = useCallback(async ({ amount, receipt }) => {
    try {
      const { data } = await api.post('/api/payments/razorpay/order', {
        amount, userId: numericId(userRef.current?.id), receipt,
      }, AUTH_OPTS);
      if (!data?.razorpayOrderId) return { ok: false, error: 'Could not start the Razorpay payment. Please try again.' };
      return {
        ok: true, razorpayOrderId: data.razorpayOrderId,
        amountPaise: data.amountPaise, currency: data.currency || 'INR',
        keyId: data.keyId || null,
      };
    } catch (e) {
      return { ok: false, error: apiMsg(e, 'Could not start the Razorpay payment. Please try again.') };
    }
  }, []);

  const verifyRazorpayPayment = useCallback(async ({
    orderId, amount, razorpayOrderId, razorpayPaymentId, razorpaySignature,
  }) => {
    try {
      const { data } = await api.post('/api/payments/razorpay/verify', {
        orderId: numericId(orderId) ?? orderId,
        userId: numericId(userRef.current?.id),
        amount, method: 'RAZORPAY',
        razorpayOrderId, razorpayPaymentId, razorpaySignature,
      }, AUTH_OPTS);
      return { ok: true, payment: data };
    } catch (e) {
      return { ok: false, error: apiMsg(e, 'Payment verification failed. Please retry verification.') };
    }
  }, []);

  // Attach a verified gateway payment to the local order record.
  const updateOrderPayment = useCallback((orderId, payment) => {
    if (!payment) return;
    setOrders((list) => list.map((o) => (String(o.id) === String(orderId) ? {
      ...o,
      paymentId: payment.id || o.paymentId || null,
      transactionId: payment.transactionId || payment.razorpayPaymentId || o.transactionId || null,
      paymentStatus: payment.status || 'PAID',
    } : o)));
  }, []);

  const advanceOrder = useCallback((id) => {
    // Compute the next stage from current state first: a cancelled or
    // delivered order must not advance locally OR on the delivery service.
    const current = orders.find((o) => String(o.id) === String(id));
    const idx = current ? STAGES.indexOf(current.status) : -1;
    if (!current || current.status === 'CANCELLED' || idx < 0 || idx >= STAGES.length - 1) {
      toast(current?.status === 'CANCELLED' ? 'This order was cancelled' : 'Order already delivered', 'info');
      return;
    }
    const next = STAGES[idx + 1];
    setOrders((list) => list.map((o) => (String(o.id) === String(id)
      ? { ...o, status: next, history: [...(o.history || []), { stage: next, at: new Date().toISOString() }] }
      : o)));
    if (numericId(id)) mirror(() => api.put(`/api/delivery/order/${id}/advance`));
    toast(`Delivery updated: ${stageLabel(next)}`, 'info');
  }, [orders, mirror, toast]);

  const cancelOrder = useCallback((id) => {
    setOrders((list) => list.map((o) => (String(o.id) === String(id) ? { ...o, status: 'CANCELLED', history: [...(o.history || []), { stage: 'CANCELLED', at: new Date().toISOString() }] } : o)));
    if (numericId(id)) mirror(() => api.put(`/api/orders/${id}/cancel`));
    toast('Order cancelled. Refund (if paid) in 3–5 days.', 'info');
  }, [mirror, toast]);

  const setOrderStatus = useCallback((id, status) => {
    setOrders((list) => list.map((o) => (String(o.id) === String(id)
      ? { ...o, status, history: [...(o.history || []), { stage: status, at: new Date().toISOString() }] } : o)));
    if (numericId(id)) mirror(() => (status === 'CANCELLED' ? api.put(`/api/orders/${id}/cancel`) : api.put(`/api/orders/${id}/status`, { status })));
    toast(`Order ${id} → ${stageLabel(status)}`, 'info');
  }, [mirror, toast]);

  // Admin product management (local + API write-through with the exact
  // ProductRequest shape; a newly created product adopts the backend id).
  const saveProduct = useCallback((p, opts = {}) => {
    const isNew = !p.id;
    const id = p.id || Math.max(0, ...products.map((x) => +x.id || 0)) + 1;
    const record = { ...p, id, image: cleanImage(p.image || p.imageUrl) || '' };
    setProducts((list) => (list.some((x) => String(x.id) === String(id))
      ? list.map((x) => (String(x.id) === String(id) ? normalizeProduct({ ...x, ...record }) : x))
      : [normalizeProduct(record), ...list]));
    const payload = {
      name: record.name, brand: record.brand || 'ShopKart', category: record.category || 'Electronics',
      price: Number(record.price || 0), mrp: Number(record.mrp || record.price || 0),
      rating: Number(record.rating || 4.2), ratingCount: Number(record.ratingCount || 100),
      stock: Number(record.stock || 0), description: record.description || '',
      highlights: Array.isArray(record.highlights) ? record.highlights.join(', ') : (record.highlights || ''),
      imageUrl: record.image, badge: record.badge || null,
      specifications: typeof record.specifications === 'string' ? record.specifications
        : record.specifications ? JSON.stringify(record.specifications) : null,
    };
    if (online && user) {
      const call = isNew ? api.post('/api/products', payload)
        : numericId(id) ? api.put(`/api/products/${id}`, payload) : Promise.reject(new Error('local-only id'));
      call.then(({ data }) => {
        if (isNew && data?.id && String(data.id) !== String(id)) {
          setProducts((list) => list.map((x) => (String(x.id) === String(id)
            ? normalizeProduct({ ...x, ...data }) : x)));
        }
      }).catch((err) => { if (!opts.silent) toast(`Saved on this device — server update failed: ${apiMsg(err, 'server unreachable')}`, 'error'); });
    }
    if (!opts.silent) toast(isNew ? 'Product added' : 'Product saved');
    return record;
  }, [online, user, toast, products]);
  const deleteProduct = useCallback((id) => {
    setProducts((list) => list.filter((x) => String(x.id) !== String(id)));
    if (numericId(id)) mirror(() => api.delete(`/api/products/${id}`));
    toast('Product deleted', 'info');
  }, [mirror, toast]);

  const myOrders = useMemo(() => {
    if (!user) return [];
    if (user.role === 'ADMIN') return orders;
    return orders.filter((o) => o.userEmail === user.email);
  }, [orders, user]);

  const value = {
    products, setProducts, online, loadingProducts, user, isAdmin: user?.role === 'ADMIN', cart, cartDetailed, cartCount,
    wishlist, orders, myOrders, toasts, toast, productById,
    addToCart, setQty, removeFromCart, clearCart, toggleWishlist, inWishlist, addDemoTrio,
    login, register, registerAccount, verifyOtp, resendOtp, requestOtp, requestLoginOtp, logout,
    placeOrder, advanceOrder, cancelOrder, setOrderStatus, saveProduct, deleteProduct,
    refreshProducts, refreshOrders,
    requestPaymentOtp, verifyPaymentOtp,
    getGatewayConfig, createRazorpayOrder, verifyRazorpayPayment, updateOrderPayment,
    categoriesList, setCategoriesList, setOnline, recent, markViewed, location, setLocation,
  };
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}
