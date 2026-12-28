import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import api from '../api.js';
import { catalog, demoTrioIds } from '../data/catalog.js';

const StoreCtx = createContext(null);
export const useStore = () => useContext(StoreCtx);

const load = (key, fallback) => {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
};
const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* ignore */ } };

export const STAGES = ['PLACED', 'CONFIRMED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'];
export const stageLabel = (s) => ({ PLACED: 'Order Placed', CONFIRMED: 'Confirmed', SHIPPED: 'Shipped', OUT_FOR_DELIVERY: 'Out for Delivery', DELIVERED: 'Delivered', CANCELLED: 'Cancelled' }[s] || s);

const demoUsers = [
  { name: 'Admin', email: 'admin@shopkart.in', password: 'admin123', role: 'ADMIN' },
  { name: 'Demo Customer', email: 'customer@shopkart.in', password: 'customer123', role: 'CUSTOMER' },
];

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

  const login = useCallback(async (email, password) => {
    const em = email.trim().toLowerCase();
    try {
      const { data } = await api.post('/api/auth/login', { email: em, password });
      const u = { name: data.name || data.user?.name || em.split('@')[0], email: data.email || em, role: (data.role || data.user?.role || 'CUSTOMER').toUpperCase(), token: data.token || data.jwt };
      setUser(u); setOnline(true); toast(`Welcome back, ${u.name}!`);
      return { ok: true, user: u };
    } catch {
      const local = [...demoUsers, ...load('sk_registered', [])].find((u) => u.email === em && u.password === password);
      if (local) {
        const u = { name: local.name, email: local.email, role: local.role || 'CUSTOMER' };
        setUser(u); toast(`Welcome, ${u.name}! (demo mode)`);
        return { ok: true, user: u };
      }
      return { ok: false, error: 'Invalid email or password. Try customer@shopkart.in / customer123' };
    }
  }, [toast]);

  const register = useCallback(async (name, email, password) => {
    const em = email.trim().toLowerCase();
    try {
      const { data } = await api.post('/api/auth/register', { name, email: em, password });
      const u = { name, email: em, role: 'CUSTOMER', token: data?.token };
      setUser(u); setOnline(true); toast('Account created. Welcome to ShopKart!');
      return { ok: true };
    } catch {
      const registered = load('sk_registered', []);
      if ([...demoUsers, ...registered].some((u) => u.email === em)) return { ok: false, error: 'Account already exists. Please login.' };
      save('sk_registered', [...registered, { name, email: em, password, role: 'CUSTOMER' }]);
      setUser({ name, email: em, role: 'CUSTOMER' });
      toast('Account created (demo mode). Welcome!');
      return { ok: true };
    }
  }, [toast]);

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
    mirror(() => api.put(`/api/delivery/${id}/advance`));
    setTimeout(() => toast(next ? `Delivery updated: ${stageLabel(next)} 🚚` : 'Order already delivered', 'info'), 0);
  }, [mirror, toast]);

  const cancelOrder = useCallback((id) => {
    setOrders((list) => list.map((o) => (String(o.id) === String(id) ? { ...o, status: 'CANCELLED', history: [...(o.history || []), { stage: 'CANCELLED', at: new Date().toISOString() }] } : o)));
    mirror(() => api.put(`/api/orders/${id}/cancel`));
    toast('Order cancelled. Refund (if paid) in 3–5 days.', 'info');
  }, [mirror, toast]);

  // Admin product management (local + API mirror).
  const saveProduct = useCallback((p) => {
    setProducts((list) => {
      const exists = list.some((x) => String(x.id) === String(p.id));
      return exists ? list.map((x) => (String(x.id) === String(p.id) ? normalizeProduct({ ...x, ...p }) : x)) : [normalizeProduct(p), ...list];
    });
    mirror(() => (p.id ? api.put(`/api/products/${p.id}`, p) : api.post('/api/products', p)));
    toast('Product saved');
  }, [mirror, toast]);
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
    login, register, logout, placeOrder, advanceOrder, cancelOrder, saveProduct, deleteProduct,
  };
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}
