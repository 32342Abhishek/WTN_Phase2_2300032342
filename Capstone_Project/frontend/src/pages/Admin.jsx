import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api.js';
import {
  STAGES, loadLocal, loadRegisteredUsers, localUsers, reviewKey, saveLocal,
  saveRegisteredUsers, stageLabel, useStore,
} from '../context/StoreContext.jsx';
import { EmptyState, Icon, ProductImg, RatingPill } from '../components/ui.jsx';
import { formatINR } from '../data/catalog.js';

const ORDER_STATUSES = [...STAGES, 'CANCELLED'];
const TABS = ['Dashboard', 'Products', 'Categories', 'Inventory', 'Orders', 'Payments', 'Delivery', 'Users', 'Reviews'];
const TAB_ICONS = {
  Dashboard: 'chart', Products: 'box', Categories: 'layers', Inventory: 'list',
  Orders: 'truck', Payments: 'card', Delivery: 'location', Users: 'users', Reviews: 'star',
};
const TAB_SUBTITLES = {
  Dashboard: 'Store overview, recent orders and stock alerts',
  Products: 'Add, edit and remove products in the catalogue',
  Categories: 'Organise the catalogue into categories',
  Inventory: 'Stock levels and low-stock alerts',
  Orders: 'Every customer order and its status',
  Payments: 'Transactions and collected revenue',
  Delivery: 'Shipments and delivery stages',
  Users: 'Customer and admin accounts',
  Reviews: 'Customer ratings and reviews',
};
const blankProduct = {
  id: '', name: '', category: 'Electronics', brand: '', price: '', mrp: '', stock: '',
  rating: 4.2, ratingCount: 100, image: '', description: '', highlights: '', specifications: '',
};

const asList = (d) => (Array.isArray(d) ? d : d?.content || d?.items || []);
const fmtDate = (v) => (v ? new Date(v).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const nextStage = (s) => STAGES[STAGES.indexOf(s) + 1] || s;

// Local user overrides (role/active/deleted) so built-in accounts can be
// managed without a server; registered users are also written back to storage.
function applyUserOverrides(list) {
  const ov = loadLocal('sk_admin_user_overrides', {});
  return list
    .filter((u) => !ov[u.email]?.deleted)
    .map((u) => ({ ...u, ...(ov[u.email] || {}) }));
}

export default function Admin() {
  const {
    user, products, setProducts, orders, saveProduct, deleteProduct, advanceOrder,
    cancelOrder, setOrderStatus, toast, categoriesList, setCategoriesList, online,
  } = useStore();
  const isAdmin = user?.role === 'ADMIN';

  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const [tab, setTabState] = useState(TABS.includes(tabParam) ? tabParam : 'Dashboard');
  const setTab = (t) => { setTabState(t); setSearchParams(t === 'Dashboard' ? {} : { tab: t }, { replace: true }); };
  useEffect(() => { if (TABS.includes(tabParam)) setTabState(tabParam); }, [tabParam]);
  const [remote, setRemote] = useState({}); // users/payments/delivery/inventory/lowStock/reviews/orders (null = API unreachable)
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(blankProduct);
  const [editing, setEditing] = useState(false);
  const [stockEdits, setStockEdits] = useState({});
  const [newCategory, setNewCategory] = useState('');
  const [catEdits, setCatEdits] = useState({});
  const [localUserList, setLocalUserList] = useState(() => applyUserOverrides(localUsers()));
  const [hiddenReviews, setHiddenReviews] = useState(() => loadLocal('sk_hidden_reviews', []));
  const [userSearch, setUserSearch] = useState('');

  const fetchAll = useCallback(async (notify = false) => {
    setLoading(true);
    const get = async (url) => { try { const { data } = await api.get(url); return data; } catch { return null; } };
    const [users, payments, delivery, inventory, lowStock, reviews, ordersApi] = await Promise.all([
      get('/api/auth/users'), get('/api/payments'), get('/api/delivery'), get('/api/inventory'),
      get('/api/inventory/low-stock'), get('/api/reviews'), get('/api/orders'),
    ]);
    setRemote({ users, payments, delivery, inventory, lowStock, reviews, orders: ordersApi });
    setLoading(false);
    if (notify) {
      toast(users || payments || ordersApi ? 'Admin data refreshed from server' : 'Server unreachable — showing data stored on this device', 'info');
    }
  }, [toast]);

  useEffect(() => { if (isAdmin) fetchAll(); }, [isAdmin, fetchAll]);

  // Best-effort server mutation: local state is already updated by the caller,
  // a failed call only toasts — it never crashes the page.
  const apiCall = useCallback(async (fn, failMsg) => {
    try { return await fn(); } catch (e) {
      toast(`${failMsg}: ${e?.response?.data?.message || e?.response?.data?.error || 'change saved on this device'}`, 'error');
      return null;
    }
  }, [toast]);

  /* ---------------- derived data (API when up, local otherwise) ---------------- */
  const users = useMemo(() => {
    if (remote.users) return asList(remote.users).map((u) => ({
      id: u.id, name: u.name, email: u.email, phone: u.phone || '', role: (u.role || 'CUSTOMER').toUpperCase(),
      emailVerified: u.emailVerified !== false || u.phoneVerified === true || u.verified === true, active: u.active !== false, createdAt: u.createdAt, remote: true,
    }));
    return localUserList;
  }, [remote.users, localUserList]);

  const mergedOrders = useMemo(() => {
    const byId = new Map();
    orders.forEach((o) => byId.set(String(o.id), {
      id: o.id, customer: o.address?.name || o.userEmail, email: o.userEmail,
      items: o.items?.reduce((n, i) => n + i.qty, 0) || 0, total: o.total,
      status: o.status, placedAt: o.placedAt, payment: o.payment, local: true,
    }));
    asList(remote.orders).forEach((o) => {
      const id = String(o.id ?? o.orderId ?? o.orderNumber);
      const prev = byId.get(id) || {};
      byId.set(id, {
        ...prev, id,
        customer: o.customerName || o.customer || prev.customer || o.email || 'Customer',
        email: o.email || o.userEmail || prev.email || '',
        items: o.items?.reduce((n, i) => n + (i.quantity ?? i.qty ?? 1), 0) || o.itemCount || prev.items || 0,
        total: Number(o.totalAmount ?? o.total ?? prev.total ?? 0),
        status: (o.status || prev.status || 'PLACED').toUpperCase(),
        placedAt: o.createdAt || o.placedAt || prev.placedAt,
        payment: o.paymentMethod || o.payment || prev.payment || '',
      });
    });
    return [...byId.values()].sort((a, b) => new Date(b.placedAt || 0) - new Date(a.placedAt || 0));
  }, [orders, remote.orders]);

  const payments = useMemo(() => {
    if (remote.payments && asList(remote.payments).length) return asList(remote.payments).map((p) => ({
      id: p.id, orderId: p.orderId ?? p.order?.id, user: p.userName || p.email || (p.userId ? `User #${p.userId}` : '—'),
      method: p.method || p.paymentMethod || '—', amount: Number(p.amount ?? p.total ?? 0),
      status: (p.status || 'SUCCESS').toUpperCase(), txn: p.transactionId || p.txnId || '—', date: p.createdAt || p.date,
    }));
    return mergedOrders.map((o) => ({
      id: `PAY-${o.id}`, orderId: o.id, user: o.email || o.customer, method: o.payment || 'UPI',
      amount: o.total,
      status: o.status === 'CANCELLED' ? 'REFUNDED' : /cash|cod/i.test(o.payment || '') ? (o.status === 'DELIVERED' ? 'PAID' : 'PENDING (COD)') : 'SUCCESS',
      txn: `TXN${String(o.id).replace(/\D/g, '').padStart(8, '0')}`, date: o.placedAt,
    }));
  }, [remote.payments, mergedOrders]);

  const shipments = useMemo(() => {
    if (remote.delivery && asList(remote.delivery).length) return asList(remote.delivery).map((d) => ({
      id: d.id, orderId: d.orderId ?? d.order?.id, customer: d.customerName || d.address || '—',
      status: (d.status || d.stage || 'PLACED').toUpperCase(),
      location: d.currentLocation || d.location || '', eta: d.estimatedDelivery || d.eta,
    }));
    return mergedOrders.filter((o) => o.status !== 'CANCELLED').map((o) => ({
      id: `SHP-${o.id}`, orderId: o.id, customer: o.customer, status: o.status,
      location: '', eta: o.placedAt ? new Date(new Date(o.placedAt).getTime() + 3 * 864e5).toISOString() : null,
    }));
  }, [remote.delivery, mergedOrders]);

  const inventory = useMemo(() => {
    if (remote.inventory) {
      const rows = asList(remote.inventory).map((r) => {
        const pid = r.productId ?? r.id;
        const p = products.find((x) => String(x.id) === String(pid));
        return { productId: pid, name: r.productName || p?.name || `Product #${pid}`, stock: Number(r.stock ?? r.quantity ?? 0), product: p };
      });
      if (rows.length) return rows;
    }
    return products.map((p) => ({ productId: p.id, name: p.name, stock: p.stock, product: p }));
  }, [remote.inventory, products]);

  const lowStockRows = useMemo(() => {
    if (remote.lowStock) {
      const rows = asList(remote.lowStock).map((r) => {
        const pid = r.productId ?? r.id;
        const p = products.find((x) => String(x.id) === String(pid));
        return { productId: pid, name: r.productName || r.name || p?.name || `Product #${pid}`, stock: Number(r.stock ?? r.quantity ?? p?.stock ?? 0), product: p };
      });
      if (rows.length) return rows;
    }
    return inventory.filter((r) => r.stock < 30);
  }, [remote.lowStock, inventory, products]);

  const reviews = useMemo(() => {
    if (remote.reviews) {
      const rows = asList(remote.reviews).map((r) => ({
        key: `api-${r.id}`, id: r.id, remote: true,
        product: r.productName || products.find((p) => String(p.id) === String(r.productId))?.name || `Product #${r.productId}`,
        productId: r.productId, author: r.userName || r.author || 'Customer',
        rating: r.rating, text: r.comment || r.text || '', date: r.createdAt || r.date,
      }));
      if (rows.length) return rows;
    }
    const rows = [];
    products.forEach((p) => {
      const extra = loadLocal(`sk_reviews_${p.id}`, []);
      [...extra, ...(p.reviews || [])].forEach((r) => {
        const key = reviewKey(p.id, r);
        if (!hiddenReviews.includes(key)) {
          rows.push({ key, product: p.name, productId: p.id, author: r.author, rating: r.rating, text: r.text, date: r.date });
        }
      });
    });
    return rows;
  }, [remote.reviews, products, hiddenReviews]);

  const revenue = useMemo(() => (remote.payments && asList(remote.payments).length
    ? payments.filter((p) => ['SUCCESS', 'PAID', 'COMPLETED'].includes(p.status)).reduce((s, p) => s + p.amount, 0)
    : mergedOrders.filter((o) => o.status !== 'CANCELLED').reduce((s, o) => s + o.total, 0)),
  [remote.payments, payments, mergedOrders]);

  if (!isAdmin) return (
    <main className="page">
      <EmptyState icon="shield" title="Admin access only">
        <p>Login with an admin account, or register as Admin with the secret code, to manage products, inventory, orders and users.</p>
        <div className="row-center"><Link className="btn btn-primary" to="/login">Login as Admin</Link>
        <Link className="btn btn-yellow" to="/register">Register as Admin</Link></div>
      </EmptyState>
    </main>
  );

  /* ---------------- actions ---------------- */
  const submitProduct = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.brand.trim() || +form.price <= 0) { toast('Fill name, brand and a valid price', 'error'); return; }
    if (form.specifications && form.specifications.trim()) {
      try { JSON.parse(form.specifications); } catch {
        toast('Specifications must be valid JSON (or leave empty for automatic specs)', 'error'); return;
      }
    }
    saveProduct({
      ...form,
      id: form.id || '',
      price: +form.price, mrp: +form.mrp || +form.price, stock: +form.stock || 0,
      rating: +form.rating || 4.2, ratingCount: +form.ratingCount || 100,
      image: form.image.trim() || undefined,
      highlights: typeof form.highlights === 'string'
        ? form.highlights.split(',').map((h) => h.trim()).filter(Boolean) : form.highlights,
    });
    setForm(blankProduct); setEditing(false);
  };
  const editId = searchParams.get('edit');
  const editApplied = React.useRef(null);
  useEffect(() => {
    if (!editId || editApplied.current === editId) return;
    const p = products.find((x) => String(x.id) === String(editId));
    if (p) { editApplied.current = editId; setTabState('Products'); editProduct(p); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editId, products]);
  const editProduct = (p) => {
    setForm({ ...blankProduct, ...p,
      highlights: Array.isArray(p.highlights) ? p.highlights.join(', ') : p.highlights || '',
      specifications: typeof p.specifications === 'string' ? p.specifications
        : p.specifications ? JSON.stringify(p.specifications, null, 2) : '' });
    setEditing(true); window.scrollTo(0, 0);
  };
  const pf = (label, key, props = {}) => (
    <label className="field">{label}<input value={form[key] ?? ''} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} /></label>
  );

  const saveStock = async (row) => {
    const stock = Math.max(0, +(stockEdits[row.productId] ?? row.stock) || 0);
    if (row.product) saveProduct({ ...row.product, stock }, { silent: true });
    else setProducts((list) => list.map((p) => (String(p.id) === String(row.productId) ? { ...p, stock } : p)));
    await apiCall(() => api.put(`/api/inventory/product/${row.productId}`, { stock, productName: row.name }), 'Inventory update failed on server');
    toast(`Stock updated: ${row.name} → ${stock}`);
  };

  const persistCategories = (list) => { setCategoriesList(list); saveLocal('sk_categories', list); };
  const addCategory = async (e) => {
    e.preventDefault();
    const name = newCategory.trim();
    if (!name) return;
    if (categoriesList.some((c) => c.name.toLowerCase() === name.toLowerCase())) { toast('Category already exists', 'error'); return; }
    const created = await apiCall(async () => (await api.post('/api/categories', { name })).data, 'Category create failed on server');
    persistCategories([...categoriesList, { id: created?.id ?? `local-${name}`, name: created?.name || name }]);
    setNewCategory(''); toast(`Category "${name}" added`);
  };
  const renameCategory = async (cat) => {
    const name = (catEdits[cat.id] ?? cat.name).trim();
    if (!name || name === cat.name) return;
    if (categoriesList.some((c) => c.id !== cat.id && c.name.toLowerCase() === name.toLowerCase())) { toast('Another category already has that name', 'error'); return; }
    persistCategories(categoriesList.map((c) => (c.id === cat.id ? { ...c, name } : c)));
    setProducts((list) => list.map((p) => (p.category === cat.name ? { ...p, category: name } : p)));
    if (/^\d+$/.test(String(cat.id))) await apiCall(() => api.put(`/api/categories/${cat.id}`, { name }), 'Category rename failed on server');
    toast(`Category renamed to "${name}"`);
  };
  const deleteCategory = async (cat) => {
    const count = products.filter((p) => p.category === cat.name).length;
    // Backend rejects deleting a category that products still use, so
    // block it here too instead of removing it locally and diverging.
    if (count) { toast(`Cannot delete "${cat.name}": ${count} product(s) use it. Move or delete those products first.`, 'error'); return; }
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    persistCategories(categoriesList.filter((c) => c.id !== cat.id));
    if (/^\d+$/.test(String(cat.id))) await apiCall(() => api.delete(`/api/categories/${cat.id}`), 'Category delete failed on server');
    toast(`Category "${cat.name}" deleted`, 'info');
  };

  const changeOrderStatus = async (o, status) => {
    if (status === o.status) return;
    if (orders.some((x) => String(x.id) === String(o.id))) {
      if (status === 'CANCELLED') cancelOrder(o.id); else setOrderStatus(o.id, status);
    } else {
      await apiCall(() => (status === 'CANCELLED'
        ? api.put(`/api/orders/${o.id}/cancel`) : api.put(`/api/orders/${o.id}/status`, { status })), 'Order status update failed on server');
      toast(`Order ${o.id} → ${stageLabel(status)}`, 'info');
    }
    setRemote((r) => (r.orders ? {
      ...r,
      orders: asList(r.orders).map((x) => (String(x.id ?? x.orderId) === String(o.id) ? { ...x, status } : x)),
    } : r));
  };

  const advanceShipment = async (sh) => {
    if (sh.status === 'DELIVERED') { toast('Already delivered', 'info'); return; }
    if (sh.status === 'CANCELLED'
      || mergedOrders.some((o) => String(o.id) === String(sh.orderId) && o.status === 'CANCELLED')) {
      toast('This order was cancelled', 'info'); return;
    }
    if (orders.some((x) => String(x.id) === String(sh.orderId))) advanceOrder(sh.orderId); // local + API mirror
    else {
      await apiCall(() => api.put(`/api/delivery/order/${sh.orderId}/advance`), 'Delivery advance failed on server');
      toast(`Delivery updated: ${stageLabel(nextStage(sh.status))}`, 'info');
    }
    setRemote((r) => (r.delivery ? {
      ...r,
      delivery: asList(r.delivery).map((d) => (String(d.orderId ?? d.order?.id) === String(sh.orderId)
        ? { ...d, status: nextStage(sh.status) } : d)),
    } : r));
  };

  const guardSelf = (u, action) => {
    if (u.email === user.email) { toast(`You cannot ${action} your own account`, 'error'); return true; }
    return false;
  };
  const updateUserLocal = (u, patch) => {
    const ov = loadLocal('sk_admin_user_overrides', {});
    ov[u.email] = { ...(ov[u.email] || {}), ...patch };
    saveLocal('sk_admin_user_overrides', ov);
    const registered = loadRegisteredUsers();
    if (registered.some((x) => x.email === u.email)) {
      saveRegisteredUsers(patch.deleted
        ? registered.filter((x) => x.email !== u.email)
        : registered.map((x) => (x.email === u.email ? { ...x, ...patch } : x)));
    }
    setLocalUserList(applyUserOverrides(localUsers()));
  };
  const patchRemoteUser = (id, patch) => setRemote((r) => (r.users ? {
    ...r, users: asList(r.users).map((x) => (String(x.id) === String(id) ? { ...x, ...patch } : x)),
  } : r));

  const changeUserRole = async (u, role) => {
    if (guardSelf(u, 'change the role of')) return;
    if (u.remote) { patchRemoteUser(u.id, { role }); await apiCall(() => api.put(`/api/auth/users/${u.id}/role`, { role }), 'Role update failed on server'); }
    else updateUserLocal(u, { role });
    toast(`${u.name} is now ${role}`);
  };
  const toggleUserActive = async (u) => {
    if (guardSelf(u, 'deactivate')) return;
    const active = !(u.active !== false);
    if (u.remote) { patchRemoteUser(u.id, { active }); await apiCall(() => api.put(`/api/auth/users/${u.id}/active`, { active }), 'Activate/deactivate failed on server'); }
    else updateUserLocal(u, { active });
    toast(`${u.name} ${active ? 'activated' : 'deactivated'}`, 'info');
  };
  const deleteUser = async (u) => {
    if (guardSelf(u, 'delete')) return;
    if (!window.confirm(`Delete user ${u.name} (${u.email})? This cannot be undone.`)) return;
    if (u.remote) {
      setRemote((r) => ({ ...r, users: asList(r.users).filter((x) => String(x.id) !== String(u.id)) }));
      await apiCall(() => api.delete(`/api/auth/users/${u.id}`), 'User delete failed on server');
    } else updateUserLocal(u, { deleted: true });
    toast(`User ${u.name} deleted`, 'info');
  };

  const deleteReview = async (r) => {
    if (!window.confirm(`Delete this review by ${r.author}?`)) return;
    if (r.remote) {
      setRemote((x) => ({ ...x, reviews: asList(x.reviews).filter((y) => String(y.id) !== String(r.id)) }));
      await apiCall(() => api.delete(`/api/reviews/${r.id}`), 'Review delete failed on server');
    } else {
      const next = [...hiddenReviews, r.key];
      setHiddenReviews(next); saveLocal('sk_hidden_reviews', next);
    }
    toast('Review deleted', 'info');
  };

  const categoryBars = categoriesList
    .map((c) => ({ label: c.name, value: products.filter((x) => x.category === c.name).length }))
    .sort((a, b) => b.value - a.value);
  const statusBars = ORDER_STATUSES.map((st) => ({
    label: stageLabel(st), value: mergedOrders.filter((o) => o.status === st).length,
  }));
  const barRows = (rows) => {
    const max = Math.max(1, ...rows.map((r) => r.value));
    return (
      <div className="admin-bars">
        {rows.map((r) => (
          <div key={r.label} className="admin-bar-row">
            <span className="admin-bar-label">{r.label}</span>
            <span className="admin-bar-track">
              <i className="admin-bar-fill" style={{ width: `${Math.round((r.value / max) * 100)}%` }} />
            </span>
            <b className="admin-bar-value">{r.value}</b>
          </div>
        ))}
      </div>
    );
  };
  const serverStatus = (
    <span className={`chip admin-server-status ${online ? '' : 'chip-warn'}`}>
      <i className={online === null ? 'dot checking' : online ? 'dot on' : 'dot off'} />
      {online === null ? 'Connecting to server…' : online ? 'Connected to server' : 'Server unreachable — local data'}
    </span>
  );

  const statusBadge = (s) => <span className={`status-badge st-${String(s).toLowerCase()}`}>{stageLabel(s)}</span>;
  const counts = {
    Products: products.length, Categories: categoriesList.length, Inventory: inventory.length,
    Orders: mergedOrders.length, Payments: payments.length, Delivery: shipments.length,
    Users: users.length, Reviews: reviews.length,
  };

  return (
    <main className="page admin-page">
      <div className="admin-layout">
        <aside className="admin-side">
          <div className="admin-brand">
            <span className="admin-brand-icon"><Icon name="chart" size={22} /></span>
            <span className="admin-brand-text">
              <b>Admin Dashboard</b>
              <small>{user.name} · {user.email}</small>
            </span>
          </div>
          <nav className="admin-nav" role="tablist" aria-label="Admin sections">
            {TABS.map((t) => (
              <button key={t} type="button" role="tab" aria-selected={tab === t}
                className={`admin-nav-item${tab === t ? ' on' : ''}`} onClick={() => setTab(t)}>
                <Icon name={TAB_ICONS[t]} size={18} />
                <span>{t}</span>
                {counts[t] != null && <em className="admin-nav-count">{counts[t]}</em>}
              </button>
            ))}
          </nav>
          <div className="admin-side-foot">
            {serverStatus}
            <Link className="admin-back-store" to="/products"><Icon name="store" size={17} /> Product catalogue</Link>
            <Link className="admin-back-store" to="/account/settings"><Icon name="user" size={17} /> Admin profile &amp; settings</Link>
          </div>
        </aside>
        <section className="admin-main">
          <div className="admin-topbar">
            <div className="admin-topbar-title">
              <p className="admin-eyebrow">ShopKart Admin</p>
              <h1>{tab === 'Dashboard' ? 'Overview' : tab}</h1>
              <p className="muted">{TAB_SUBTITLES[tab]}</p>
            </div>
            <button className="btn btn-small admin-refresh" type="button" onClick={() => fetchAll(true)} disabled={loading}>
              {loading ? 'Refreshing…' : <><Icon name="refresh" size={14} /> Refresh data</>}
            </button>
          </div>
          <div className="admin-content">

      {tab === 'Dashboard' && (
        <>
          <div className="stat-grid">
            <div className="stat admin-stat"><span className="stat-icon"><Icon name="users" size={20} /></span><b>{users.length}</b><small>Total Users</small></div>
            <div className="stat admin-stat"><span className="stat-icon"><Icon name="box" size={20} /></span><b>{products.length}</b><small>Total Products</small></div>
            <div className="stat admin-stat"><span className="stat-icon"><Icon name="list" size={20} /></span><b>{mergedOrders.length}</b><small>Total Orders</small></div>
            <div className="stat admin-stat"><span className="stat-icon"><Icon name="cash" size={20} /></span><b>{formatINR(revenue)}</b><small>Revenue</small></div>
            <div className="stat admin-stat warn"><span className="stat-icon"><Icon name="alert" size={20} /></span><b>{lowStockRows.length}</b><small>Low Stock Alerts</small></div>
            <div className="stat admin-stat"><span className="stat-icon"><Icon name="layers" size={20} /></span><b>{categoriesList.length}</b><small>Categories</small></div>
            <div className="stat admin-stat"><span className="stat-icon"><Icon name="star" size={20} /></span><b>{reviews.length}</b><small>Reviews</small></div>
            <div className="stat admin-stat"><span className="stat-icon"><Icon name="truck" size={20} /></span><b>{shipments.filter((s) => s.status !== 'DELIVERED').length}</b><small>Active Deliveries</small></div>
          </div>
          <div className="two-col admin-cols">
            <section className="panel">
              <h2>Recent Orders</h2>
              {!mergedOrders.length ? <p className="muted">No orders yet.</p> : mergedOrders.slice(0, 5).map((o) => (
                <div key={o.id} className="admin-list-row">
                  <span><b>{o.id}</b><small>{o.customer} · {fmtDate(o.placedAt)}</small></span>
                  <span>{formatINR(o.total)}</span>{statusBadge(o.status)}
                </div>
              ))}
              <button type="button" className="btn btn-small" onClick={() => setTab('Orders')}>Manage orders</button>
            </section>
            <section className="panel">
              <h2><Icon name="alert" size={19} /> Low Stock Alerts</h2>
              {!lowStockRows.length ? <p className="muted">All products are well stocked.</p> : lowStockRows.slice(0, 6).map((r) => (
                <div key={r.productId} className="admin-list-row">
                  <span>{r.product && <ProductImg p={r.product} className="thumb" />}<b>{r.name}</b></span>
                  <span className="low-tag">{r.stock} left</span>
                </div>
              ))}
              <button type="button" className="btn btn-small" onClick={() => setTab('Inventory')}>Manage inventory</button>
            </section>
          </div>
          <div className="two-col admin-cols">
            <section className="panel admin-bars-panel">
              <h2>Products by Category</h2>
              {categoryBars.length ? barRows(categoryBars) : <p className="muted">No categories yet.</p>}
            </section>
            <section className="panel admin-bars-panel">
              <h2>Orders by Status</h2>
              {barRows(statusBars)}
            </section>
          </div>
        </>
      )}

      {tab === 'Products' && (
        <>
          <section className="panel">
            <h2>{editing ? `Edit Product #${form.id}` : 'Add New Product'}</h2>
            <form onSubmit={submitProduct}>
              <div className="form-grid">
                {pf('Product name', 'name', { placeholder: 'e.g. boAt Airdopes 141' })}
                {pf('Brand', 'brand', { placeholder: 'e.g. boAt' })}
                <label className="field">Category
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {[...new Set([...categoriesList.map((c) => c.name), form.category].filter(Boolean))].map((c) => <option key={c}>{c}</option>)}
                  </select></label>
                {pf('Price (₹)', 'price', { type: 'number', min: 1 })}
                {pf('MRP (₹)', 'mrp', { type: 'number', min: 1 })}
                {pf('Stock', 'stock', { type: 'number', min: 0 })}
                {pf('Rating (0–5)', 'rating', { type: 'number', min: 0, max: 5, step: 0.1 })}
                {pf('Highlights (comma separated)', 'highlights', { placeholder: 'Fast charge, 1yr warranty' })}
              </div>
              <div className="img-url-row">
                <label className="field grow">Product image URL (photo)
                  <input value={form.image || ''} placeholder="https://…/product-photo.jpg (leave empty for bundled image)"
                    onChange={(e) => setForm({ ...form, image: e.target.value })} />
                  <small className="field-hint">Live preview on the right. A broken URL falls back to the bundled image automatically.</small>
                </label>
                <ProductImg src={form.image || undefined} id={form.id || 1} className="img-preview" alt="Product preview" />
              </div>
              <label className="field">Description
                <textarea rows={3} value={form.description || ''} placeholder="Describe the product…"
                  onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
              <label className="field">Specifications (JSON — key features appear as arrow highlights on the last gallery image; full specs in the table below)
                <textarea rows={7} value={form.specifications || ''} spellCheck="false"
                  placeholder={'{"about":"...","keyFeatures":[{"icon":"battery","label":"Battery","value":"5000 mAh"}],"groups":[{"title":"Display","rows":[["Screen","6.1 inch"]]}]}'}
                  onChange={(e) => setForm({ ...form, specifications: e.target.value })} />
                <small className="field-hint">Leave empty to use the automatic specifications. Icons: monitor, camera, cpu, battery, layers, shield, wifi, droplet, activity, shirt, book, sparkles.</small>
              </label>
              <div className="row">
                <button className="btn btn-primary" type="submit">{editing ? 'Save Changes' : 'Add Product'}</button>
                {editing && <button className="btn" type="button" onClick={() => { setForm(blankProduct); setEditing(false); }}>Cancel</button>}
              </div>
            </form>
          </section>
          <section className="panel">
            <h2>All Products ({products.length})</h2>
            <div className="table-wrap"><table className="table">
              <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Rating</th><th>Actions</th></tr></thead>
              <tbody>{products.map((p) => (
                <tr key={p.id} className={p.stock < 30 ? 'low-row' : ''}>
                  <td><ProductImg p={p} className="thumb" /> <b>{p.name}</b><br /><small className="muted">{p.brand}</small></td>
                  <td>{p.category}</td><td>{formatINR(p.price)}<br /><s className="muted">{formatINR(p.mrp)}</s></td>
                  <td>{p.stock}{p.stock < 30 && <span className="low-tag">Low stock</span>}</td>
                  <td><RatingPill rating={p.rating} /></td>
                  <td><div className="row">
                    <Link className="btn btn-small" to={`/product/${p.id}`}>View</Link>
                    <button className="btn btn-small" onClick={() => editProduct(p)}>Edit</button>
                    <button className="btn btn-small btn-danger" onClick={() => { if (window.confirm(`Delete "${p.name}"?`)) deleteProduct(p.id); }}>Delete</button>
                  </div></td>
                </tr>))}</tbody>
            </table></div>
          </section>
        </>
      )}

      {tab === 'Categories' && (
        <section className="panel">
          <h2>Categories ({categoriesList.length})</h2>
          <form className="row" onSubmit={addCategory}>
            <input className="grow-input" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="New category name, e.g. Grocery" />
            <button className="btn btn-primary" type="submit"><Icon name="plus" size={15} /> Add Category</button>
          </form>
          <div className="table-wrap"><table className="table">
            <thead><tr><th>Category</th><th>Products</th><th>Rename</th><th>Actions</th></tr></thead>
            <tbody>{categoriesList.map((c) => (
              <tr key={c.id}>
                <td>{(() => { const cover = products.find((p) => p.category === c.name); return cover ? <ProductImg p={cover} className="thumb" /> : null; })()} <b>{c.name}</b></td>
                <td>{products.filter((p) => p.category === c.name).length}</td>
                <td><input className="rename-input" value={catEdits[c.id] ?? c.name}
                  onChange={(e) => setCatEdits({ ...catEdits, [c.id]: e.target.value })} /></td>
                <td><div className="row">
                  <button className="btn btn-small" onClick={() => renameCategory(c)}>Rename</button>
                  <Link className="btn btn-small" to={`/products?cat=${encodeURIComponent(c.name)}`}>View</Link>
                  <button className="btn btn-small btn-danger" onClick={() => deleteCategory(c)}>Delete</button>
                </div></td>
              </tr>))}</tbody>
          </table></div>
        </section>
      )}

      {tab === 'Inventory' && (
        <>
          {lowStockRows.length > 0 && (
            <section className="panel alert-panel">
              <h2><Icon name="alert" size={19} /> Low Stock Alerts ({lowStockRows.length})</h2>
              <div className="row">{lowStockRows.map((r) => (
                <span key={r.productId} className="chip chip-warn">{r.name}: {r.stock} left</span>
              ))}</div>
            </section>
          )}
          <section className="panel">
            <h2>Inventory ({remote.inventory ? 'from server' : 'local data'})</h2>
            <div className="table-wrap"><table className="table">
              <thead><tr><th>Product</th><th>Current Stock</th><th>Update Stock</th><th>Action</th></tr></thead>
              <tbody>{inventory.map((r) => (
                <tr key={r.productId} className={r.stock < 30 ? 'low-row' : ''}>
                  <td>{r.product && <ProductImg p={r.product} className="thumb" />} <b>{r.name}</b>
                    {r.stock < 30 && <span className="low-tag">{r.stock <= 0 ? 'Out of stock' : 'Low stock'}</span>}</td>
                  <td><b>{r.stock}</b></td>
                  <td><input className="stock-input" type="number" min="0" value={stockEdits[r.productId] ?? r.stock}
                    onChange={(e) => setStockEdits({ ...stockEdits, [r.productId]: e.target.value })} /></td>
                  <td><button className="btn btn-small btn-primary" onClick={() => saveStock(r)}>Save stock</button></td>
                </tr>))}</tbody>
            </table></div>
          </section>
        </>
      )}

      {tab === 'Orders' && (
        <section className="panel">
          <h2>All Orders ({mergedOrders.length})</h2>
          {!mergedOrders.length ? <p className="muted">No orders yet.</p> : (
            <div className="table-wrap"><table className="table">
              <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Change Status</th><th>Action</th></tr></thead>
              <tbody>{mergedOrders.map((o) => (
                <tr key={o.id}>
                  <td><Link to={`/orders/${o.id}`}><b>{o.id}</b></Link><br /><small className="muted">{fmtDate(o.placedAt)}</small></td>
                  <td>{o.customer}<br /><small className="muted">{o.email}</small></td>
                  <td>{o.items}</td><td>{formatINR(o.total)}</td><td>{o.payment || '—'}</td>
                  <td>{statusBadge(o.status)}</td>
                  <td><select className="status-select" value={o.status} onChange={(e) => changeOrderStatus(o, e.target.value)}>
                    {ORDER_STATUSES.map((s) => <option key={s} value={s}>{stageLabel(s)}</option>)}
                  </select></td>
                  <td>{o.status !== 'CANCELLED'
                    ? <button className="btn btn-small btn-danger" onClick={() => { if (window.confirm(`Cancel order ${o.id}?`)) changeOrderStatus(o, 'CANCELLED'); }}>Cancel</button>
                    : <span className="muted">—</span>}</td>
                </tr>))}</tbody>
            </table></div>
          )}
        </section>
      )}

      {tab === 'Payments' && (
        <section className="panel">
          <h2>Payments ({payments.length}) {remote.payments ? '' : '· derived from orders'}</h2>
          <p className="muted">Collected revenue: <b>{formatINR(revenue)}</b></p>
          {!payments.length ? <p className="muted">No transactions yet.</p> : (
            <div className="table-wrap"><table className="table">
              <thead><tr><th>Payment ID</th><th>Order</th><th>User</th><th>Method</th><th>Amount</th><th>Status</th><th>Transaction ID</th><th>Date</th></tr></thead>
              <tbody>{payments.map((p) => (
                <tr key={p.id}>
                  <td><b>{p.id}</b></td><td>{p.orderId ?? '—'}</td><td>{p.user}</td><td>{p.method}</td>
                  <td>{formatINR(p.amount)}</td>
                  <td><span className={`status-badge ${['SUCCESS', 'PAID', 'COMPLETED'].includes(p.status) ? 'st-delivered' : p.status === 'REFUNDED' || p.status === 'FAILED' ? 'st-cancelled' : 'st-shipped'}`}>{p.status}</span></td>
                  <td><small>{p.txn}</small></td><td>{fmtDate(p.date)}</td>
                </tr>))}</tbody>
            </table></div>
          )}
        </section>
      )}

      {tab === 'Delivery' && (
        <section className="panel">
          <h2>Shipments ({shipments.length})</h2>
          {!shipments.length ? <p className="muted">No shipments yet.</p> : (
            <div className="table-wrap"><table className="table">
              <thead><tr><th>Shipment</th><th>Order</th><th>Customer / Address</th><th>Stage</th><th>Location</th><th>Expected</th><th>Action</th></tr></thead>
              <tbody>{shipments.map((sh) => (
                <tr key={sh.id}>
                  <td><b>{sh.id}</b></td>
                  <td><Link to={`/orders/${sh.orderId}`}>{sh.orderId}</Link></td>
                  <td>{sh.customer}</td>
                  <td>{statusBadge(sh.status)}</td>
                  <td>{sh.location || '—'}</td>
                  <td>{fmtDate(sh.eta)}</td>
                  <td>{sh.status !== 'DELIVERED'
                    ? <button className="btn btn-small btn-primary" onClick={() => advanceShipment(sh)}>Advance to {stageLabel(nextStage(sh.status))}</button>
                    : <span className="verified-cell"><Icon name="checkCircle" size={15} /> Delivered</span>}</td>
                </tr>))}</tbody>
            </table></div>
          )}
        </section>
      )}

      {tab === 'Users' && (
        <section className="panel">
          <h2>Users ({users.length}) {remote.users ? '· from server' : '· local accounts'}</h2>
          <input className="grow-input" value={userSearch} onChange={(e) => setUserSearch(e.target.value)}
            placeholder="Search by name, email or phone…" style={{ marginBottom: 12 }} />
          <div className="table-wrap"><table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Verified</th><th>Active</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>{users
              .filter((u) => `${u.name} ${u.email} ${u.phone || ''}`.toLowerCase().includes(userSearch.toLowerCase()))
              .map((u) => (
                <tr key={u.id ?? u.email} className={u.active === false ? 'inactive-row' : ''}>
                  <td><b>{u.name}</b>{u.email === user.email && <small className="muted"> (you)</small>}</td>
                  <td>{u.email}</td><td>{u.phone || '—'}</td>
                  <td><select className="status-select" value={u.role} disabled={u.email === user.email}
                    onChange={(e) => changeUserRole(u, e.target.value)}>
                    <option value="CUSTOMER">CUSTOMER</option><option value="ADMIN">ADMIN</option>
                  </select></td>
                  <td>{(u.emailVerified || u.phoneVerified || u.verified) ? <span className="verified-cell"><Icon name="checkCircle" size={15} /> Verified</span> : <span className="pending-cell"><Icon name="clock" size={15} /> Pending OTP</span>}</td>
                  <td><button className={`toggle ${u.active !== false ? 'on' : ''}`} disabled={u.email === user.email}
                    onClick={() => toggleUserActive(u)} aria-label={`Toggle active for ${u.name}`}>
                    {u.active !== false ? 'Active' : 'Inactive'}</button></td>
                  <td>{fmtDate(u.createdAt)}</td>
                  <td><button className="btn btn-small btn-danger" disabled={u.email === user.email} onClick={() => deleteUser(u)}>Delete</button></td>
                </tr>))}</tbody>
          </table></div>
        </section>
      )}

      {tab === 'Reviews' && (
        <section className="panel">
          <h2>Reviews ({reviews.length}) {remote.reviews ? '· from server' : '· local reviews'}</h2>
          {!reviews.length ? <p className="muted">No reviews.</p> : (
            <div className="table-wrap"><table className="table">
              <thead><tr><th>Product</th><th>Author</th><th>Rating</th><th>Review</th><th>Date</th><th>Action</th></tr></thead>
              <tbody>{reviews.map((r) => (
                <tr key={r.key}>
                  <td>{r.productId != null ? <Link to={`/product/${r.productId}`}><b>{r.product}</b></Link> : <b>{r.product}</b>}</td>
                  <td>{r.author}</td>
                  <td><RatingPill rating={r.rating} /></td>
                  <td>{r.text}</td>
                  <td>{fmtDate(r.date)}</td>
                  <td><button className="btn btn-small btn-danger" onClick={() => deleteReview(r)}>Delete</button></td>
                </tr>))}</tbody>
            </table></div>
          )}
        </section>
      )}
          </div>
        </section>
      </div>
    </main>
  );
}
