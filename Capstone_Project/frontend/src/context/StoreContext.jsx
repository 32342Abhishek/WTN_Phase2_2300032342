import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import api from '../api.js';
import { catalog, categories as staticCategories, demoTrioIds } from '../data/catalog.js';

const StoreCtx = createContext(null);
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
  { id: 'demo-customer', name: 'Demo Customer', email: 'customer@shopkart.in', password: 'customer123', role: 'CUSTOMER', phone: '9876543210', emailVerified: true, active: true, createdAt: null, demo: true },
];
// Admin offline overrides (role/active/deleted) apply to demo + registered users.
export const localUsers = () => {
  const ov = load('sk_admin_user_overrides', {});
  return [...DEMO_USERS, ...loadRegisteredUsers()]
    .filter((u) => !ov[u.email]?.deleted)
    .map((u) => ({ ...u, ...(ov[u.email] || {}) }));
};
const AUTH_OPTS = { timeout: 10000 }; // auth may cold-start; refused connections still fail fast

const apiMsg = (e, fallback) => e?.response?.data?.message || e?.response?.data?.error || fallback;
const isNetworkError = (e) => !e?.response; // no HTTP response => backend unreachable => offline demo
const genOtp = () => String(Math.floor(100000 + Math.random() * 900000));
function storePendingOtp(email, purpose) {
  const otp = genOtp();
  const all = load('sk_pending_otp', {});
  all[`${purpose}:${email}`] = { otp, expiresAt: Date.now() + 5 * 60 * 1000 };
  save('sk_pending_otp', all);
  return otp;
}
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
    id: 'SKDEMO1001', userEmail: 'customer@shopkart.in', items,
    address: { name: 'Demo Customer', phone: '9876543210', pincode: '560001', city: 'Bengaluru', state: 'Karnataka', line: '12, MG Road' },
    payment: 'UPI', subtotal: total, delivery: 0, couponDiscount: 0, total,
    status: 'SHIPPED', placedAt: new Date(now - 2 * 864e5).toISOString(),
    history: [
      { stage: 'PLACED', at: new Date(now - 2 * 864e5).toISOString() },
      { stage: 'CONFIRMED', at: new Date(now - 2 * 864e5 + 36e5).toISOString() },
      { stage: 'SHIPPED', at: new Date(now - 864e5).toISOString() },
    ],
    note: 'Case-study demo order — track its delivery stages here.',
  }];
  save('sk_orders', seed);
  return seed;
}

function normalizeProduct(p) {
  const id = p.id ?? p.productId;
  const base = catalog.find((c) => String(c.id) === String(id)) || {};
  return {
    ...base, ...p, id,
    name: p.name || p.title || base.name || 'Product',
    category: p.category || base.category || 'Electronics',
    brand: p.brand || base.brand || 'ShopKart',
    price: Number(p.price ?? base.price ?? 0),
    mrp: Number(p.mrp ?? p.originalPrice ?? base.mrp ?? p.price ?? 0),
    rating: Number(p.rating ?? base.rating ?? 4.2),
    ratingCount: Number(p.ratingCount ?? p.ratings ?? base.ratingCount ?? 100),
    stock: Number(p.stock ?? p.inventory ?? base.stock ?? 50),
    image: p.image || p.imageUrl || base.image || `/products/p${id}.svg`,
    highlights: Array.isArray(p.highlights) ? p.highlights : (base.highlights || ['Quality assured by ShopKart']),
    description: p.description || base.description || '',
    reviews: Array.isArray(p.reviews) ? p.reviews : (base.reviews || []),
    badge: p.badge || base.badge || null,
  };
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(catalog);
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
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  const toast = useCallback((msg, type = 'success') => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  useEffect(() => save('sk_cart', cart), [cart]);
  useEffect(() => save('sk_wishlist', wishlist), [wishlist]);
  useEffect(() => save('sk_orders', orders), [orders]);
  useEffect(() => { if (user) save('sk_user', user); else localStorage.removeItem('sk_user'); }, [user]);

  // Probe backend once on load; fall back to bundled catalog if unreachable.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await api.get('/api/products');
        const list = Array.isArray(data) ? data : (data.products || data.content || []);
        if (!cancelled && list.length) { setProducts(list.map(normalizeProduct)); setOnline(true); }
        else if (!cancelled) setOnline(false);
      } catch { if (!cancelled) setOnline(false); }
      finally { if (!cancelled) setLoadingProducts(false); }
      try {
        const { data } = await api.get('/api/categories');
        const list = (Array.isArray(data) ? data : data.categories || data.content || [])
          .map((c) => (typeof c === 'string' ? { id: c, name: c } : { id: c.id ?? c.name, name: c.name })).filter((c) => c.name);
        if (!cancelled && list.length) setCategoriesList(list);
      } catch { /* keep local/static categories */ }
    })();
    return () => { cancelled = true; };
  }, []);

  const productById = useCallback((id) => products.find((p) => String(p.id) === String(id)), [products]);

  // Fire-and-forget API mirror; local state is always the UI source of truth.
  const mirror = useCallback((fn) => { if (online && user) fn().catch(() => {}); }, [online, user]);

  const addToCart = useCallback((id, qty = 1, silent = false) => {
    setCart((c) => {
      const found = c.find((i) => String(i.id) === String(id));
      return found ? c.map((i) => (String(i.id) === String(id) ? { ...i, qty: i.qty + qty } : i)) : [...c, { id, qty }];
    });
    mirror(() => api.post('/api/cart/items', { productId: id, quantity: qty }));
    if (!silent) toast('Added to cart 🛒');
  }, [mirror, toast]);

  const setQty = useCallback((id, qty) => {
    setCart((c) => (qty <= 0 ? c.filter((i) => String(i.id) !== String(id)) : c.map((i) => (String(i.id) === String(id) ? { ...i, qty } : i))));
  }, []);
  const removeFromCart = useCallback((id) => { setCart((c) => c.filter((i) => String(i.id) !== String(id))); toast('Removed from cart', 'info'); }, [toast]);
  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback((id) => {
    setWishlist((w) => {
      const has = w.some((x) => String(x) === String(id));
      toast(has ? 'Removed from wishlist' : 'Saved to wishlist ❤️', 'info');
      return has ? w.filter((x) => String(x) !== String(id)) : [...w, id];
    });
    mirror(() => api.post('/api/wishlist', { productId: id }));
  }, [mirror, toast]);
  const inWishlist = useCallback((id) => wishlist.some((x) => String(x) === String(id)), [wishlist]);

  const addDemoTrio = useCallback(() => {
    demoTrioIds.forEach((id) => addToCart(id, 1, true));
    toast('Demo: 3 products added — SoundWave Earbuds, Yoga Mat & Atomic Habits');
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
    if (!found || found.password !== password) return { error: 'Invalid email or password. Try customer@shopkart.in / customer123' };
    if (found.active === false) return { error: 'This account has been deactivated by the admin. Please contact support.' };
    if (found.emailVerified === false) return { error: 'Please verify your email with the OTP sent to you before logging in.', needsVerify: true, email: em };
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
        return { ok: false, needsVerify: true, email: em, error: msg || 'Please verify your email with OTP before logging in.' };
      }
      // Backend unreachable OR it rejected a known local/demo account:
      // exact local credential match still logs in (offline demo fallback).
      const local = localLoginCheck(em, password);
      if (local.user) return startSession(local.user, `Welcome, ${local.user.name}!${isNetworkError(e) ? ' (offline demo mode)' : ''}`);
      if (local.needsVerify) return { ok: false, needsVerify: true, email: em, error: local.error };
      return { ok: false, error: isNetworkError(e) ? local.error : (msg || local.error) };
    }
  }, [startSession, localLoginCheck]);

  // Register (customer or admin) -> OTP verification step. Online: backend
  // sends the OTP (demoOtp only returned in demo/no-SMTP mode). Offline: the
  // account is stored in sk_registered_users and a demo OTP is generated here.
  const registerAccount = useCallback(async ({ name, email, phone, password, role = 'CUSTOMER', adminCode = '' }) => {
    const em = email.trim().toLowerCase();
    const r = role.toUpperCase();
    try {
      const { data } = await api.post('/api/auth/register', { name, email: em, phone, password, role: r, adminCode: r === 'ADMIN' ? adminCode : undefined }, AUTH_OPTS);
      setOnline(true);
      return { ok: true, email: data?.email || em, role: (data?.role || r).toUpperCase(), demoOtp: data?.demoOtp || null, offline: false, message: data?.message };
    } catch (e) {
      if (!isNetworkError(e)) return { ok: false, error: apiMsg(e, 'Registration failed. Please check your details and try again.') };
      // Offline demo registration
      if (r === 'ADMIN' && adminCode.trim() !== ADMIN_CODE) return { ok: false, error: 'Invalid admin secret code. Ask the store owner for the admin code (demo code is in the project README).' };
      const registered = loadRegisteredUsers();
      const existing = [...DEMO_USERS, ...registered].find((u) => u.email === em);
      if (existing && existing.emailVerified !== false) return { ok: false, error: 'Account already exists. Please login.' };
      const record = {
        id: existing?.id || `local-${Date.now()}`, name, email: em, phone, password, role: r,
        emailVerified: false, active: true, createdAt: existing?.createdAt || new Date().toISOString(),
      };
      saveRegisteredUsers(existing ? registered.map((u) => (u.email === em ? record : u)) : [...registered, record]);
      const otp = storePendingOtp(em, 'REGISTER');
      return { ok: true, email: em, role: r, demoOtp: otp, offline: true };
    }
  }, []);

  // Verify an OTP. purpose: 'REGISTER' (after sign-up / unverified login) or 'LOGIN'.
  const verifyOtp = useCallback(async ({ email, otp, purpose = 'REGISTER' }) => {
    const em = email.trim().toLowerCase();
    try {
      const url = purpose === 'LOGIN' ? '/api/auth/login-otp/verify' : '/api/auth/verify-otp';
      const body = purpose === 'LOGIN' ? { email: em, otp } : { email: em, otp, purpose };
      const { data } = await api.post(url, body, AUTH_OPTS);
      setOnline(true);
      const u = sessionUser(data, { email: em });
      return startSession(u, purpose === 'REGISTER' ? `Email verified. Welcome to ShopKart, ${u.name}!` : `Welcome back, ${u.name}!`);
    } catch (e) {
      if (!isNetworkError(e)) return { ok: false, error: apiMsg(e, 'Invalid or expired OTP. Please try again or resend a new OTP.') };
      const all = load('sk_pending_otp', {});
      const pending = all[`${purpose}:${em}`];
      if (!pending) return { ok: false, error: 'No OTP found for this email (it may have expired). Tap "Resend OTP" to get a new one.' };
      if (Date.now() > pending.expiresAt) return { ok: false, error: 'This OTP has expired. Tap "Resend OTP" to get a new one.' };
      if (String(otp).trim() !== pending.otp) return { ok: false, error: 'Wrong OTP. Please check the 6-digit code and try again.' };
      delete all[`${purpose}:${em}`]; save('sk_pending_otp', all);
      const registered = loadRegisteredUsers();
      let found = [...DEMO_USERS, ...registered].find((u) => u.email === em);
      if (!found) return { ok: false, error: 'Account not found. Please register first.' };
      if (found.active === false) return { ok: false, error: 'This account has been deactivated by the admin.' };
      if (!found.demo && found.emailVerified === false) {
        found = { ...found, emailVerified: true };
        saveRegisteredUsers(registered.map((u) => (u.email === em ? found : u)));
      }
      return startSession(sessionUser({}, found), purpose === 'REGISTER' ? `Email verified. Welcome to ShopKart, ${found.name}!` : `Welcome back, ${found.name}!`);
    }
  }, [startSession]);

  // Resend OTP for REGISTER, or request a LOGIN OTP (same offline handling).
  const resendOtp = useCallback(async ({ email, purpose = 'REGISTER' }) => {
    const em = email.trim().toLowerCase();
    try {
      const url = purpose === 'LOGIN' ? '/api/auth/login-otp/request' : '/api/auth/resend-otp';
      const body = purpose === 'LOGIN' ? { email: em } : { email: em, purpose };
      const { data } = await api.post(url, body, AUTH_OPTS);
      setOnline(true);
      return { ok: true, demoOtp: data?.demoOtp || null, offline: false, message: data?.message };
    } catch (e) {
      if (!isNetworkError(e)) return { ok: false, error: apiMsg(e, 'Could not send OTP. Please try again.') };
      const found = localUsers().find((u) => u.email === em);
      if (!found) return { ok: false, error: 'No account found with this email (offline demo). Please register first.' };
      if (found.active === false) return { ok: false, error: 'This account has been deactivated by the admin.' };
      const otp = storePendingOtp(em, purpose);
      return { ok: true, demoOtp: otp, offline: true };
    }
  }, []);
  const requestLoginOtp = useCallback((email) => resendOtp({ email, purpose: 'LOGIN' }), [resendOtp]);

  // Back-compat wrapper (older callers): register then auto-verify is no
  // longer possible, so this just starts the OTP flow.
  const register = useCallback((name, email, password) => registerAccount({ name, email, password }), [registerAccount]);

  const logout = useCallback(() => { setUser(null); toast('Logged out. See you soon!', 'info'); }, [toast]);

  const placeOrder = useCallback(async (draft) => {
    let apiId = null;
    if (online) {
      try {
        const { data } = await api.post('/api/orders', draft);
        apiId = data?.id || data?.orderId || null;
      } catch { /* fall through to local order */ }
    }
    const order = {
      ...draft,
      id: apiId ? String(apiId) : `SK${Date.now().toString().slice(-8)}`,
      userEmail: user?.email || draft.address?.email || 'guest@shopkart.in',
      status: 'PLACED',
      placedAt: new Date().toISOString(),
      history: [{ stage: 'PLACED', at: new Date().toISOString() }],
    };
    setOrders((o) => [order, ...o]);
    clearCart();
    return order;
  }, [online, user, clearCart]);

  const advanceOrder = useCallback((id) => {
    let next = null;
    setOrders((list) => list.map((o) => {
      if (String(o.id) !== String(id) || o.status === 'CANCELLED') return o;
      const idx = STAGES.indexOf(o.status);
      if (idx < 0 || idx >= STAGES.length - 1) return o;
      next = STAGES[idx + 1];
      return { ...o, status: next, history: [...(o.history || []), { stage: next, at: new Date().toISOString() }] };
    }));
    mirror(() => api.put(`/api/delivery/order/${id}/advance`));
    setTimeout(() => toast(next ? `Delivery updated: ${stageLabel(next)} 🚚` : 'Order already delivered', 'info'), 0);
  }, [mirror, toast]);

  const cancelOrder = useCallback((id) => {
    setOrders((list) => list.map((o) => (String(o.id) === String(id) ? { ...o, status: 'CANCELLED', history: [...(o.history || []), { stage: 'CANCELLED', at: new Date().toISOString() }] } : o)));
    mirror(() => api.put(`/api/orders/${id}/cancel`));
    toast('Order cancelled. Refund (if paid) in 3–5 days.', 'info');
  }, [mirror, toast]);

  const setOrderStatus = useCallback((id, status) => {
    setOrders((list) => list.map((o) => (String(o.id) === String(id)
      ? { ...o, status, history: [...(o.history || []), { stage: status, at: new Date().toISOString() }] } : o)));
    mirror(() => (status === 'CANCELLED' ? api.put(`/api/orders/${id}/cancel`) : api.put(`/api/orders/${id}/status`, { status })));
    toast(`Order ${id} → ${stageLabel(status)}`, 'info');
  }, [mirror, toast]);

  // Admin product management (local + API mirror).
  const saveProduct = useCallback((p, opts = {}) => {
    const isNew = !p.id;
    const id = p.id || Math.max(0, ...products.map((x) => +x.id || 0)) + 1;
    const record = { ...p, id, image: p.image || p.imageUrl || `/products/p${id}.svg` };
    setProducts((list) => (list.some((x) => String(x.id) === String(id))
      ? list.map((x) => (String(x.id) === String(id) ? normalizeProduct({ ...x, ...record }) : x))
      : [normalizeProduct(record), ...list]));
    const payload = { ...record, imageUrl: record.image, highlights: Array.isArray(record.highlights) ? record.highlights.join(', ') : record.highlights };
    mirror(() => (isNew ? api.post('/api/products', payload) : api.put(`/api/products/${id}`, payload)));
    if (!opts.silent) toast(isNew ? 'Product added' : 'Product saved');
    return record;
  }, [mirror, toast, products]);
  const deleteProduct = useCallback((id) => {
    setProducts((list) => list.filter((x) => String(x.id) !== String(id)));
    mirror(() => api.delete(`/api/products/${id}`));
    toast('Product deleted', 'info');
  }, [mirror, toast]);

  const myOrders = useMemo(() => {
    if (!user) return [];
    if (user.role === 'ADMIN') return orders;
    return orders.filter((o) => o.userEmail === user.email);
  }, [orders, user]);

  const value = {
    products, setProducts, online, loadingProducts, user, cart, cartDetailed, cartCount,
    wishlist, orders, myOrders, toasts, toast, productById,
    addToCart, setQty, removeFromCart, clearCart, toggleWishlist, inWishlist, addDemoTrio,
    login, register, registerAccount, verifyOtp, resendOtp, requestLoginOtp, logout,
    placeOrder, advanceOrder, cancelOrder, setOrderStatus, saveProduct, deleteProduct,
    categoriesList, setCategoriesList, setOnline,
  };
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}
