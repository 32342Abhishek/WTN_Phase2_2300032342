import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { stageLabel, useStore } from '../context/StoreContext.jsx';
import { categories, formatINR } from '../data/catalog.js';

const blank = { id: '', name: '', category: 'Electronics', brand: '', price: '', mrp: '', stock: '', rating: 4.2, ratingCount: 100 };

export default function Admin() {
  const { user, products, orders, saveProduct, deleteProduct, advanceOrder, toast } = useStore();
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(false);
  const [stockEdits, setStockEdits] = useState({});

  const revenue = useMemo(() => orders.filter((o) => o.status !== 'CANCELLED').reduce((s, o) => s + o.total, 0), [orders]);
  const lowStock = products.filter((p) => p.stock < 30);

  if (!user || user.role !== 'ADMIN') return (
    <main className="page"><div className="empty"><div className="empty-icon">🛡️</div>
      <h2>Admin access only</h2><p>Login as admin@shopkart.in / admin123 to manage products, inventory and orders.</p>
      <Link className="btn btn-primary" to="/login">Login as Admin</Link></div></main>
  );

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.brand.trim() || +form.price <= 0) { toast('Fill name, brand and a valid price', 'error'); return; }
    saveProduct({
      ...form,
      id: form.id || Math.max(0, ...products.map((p) => +p.id || 0)) + 1,
      price: +form.price, mrp: +form.mrp || +form.price, stock: +form.stock || 0,
      image: form.image || `/products/p${(Math.abs(form.name.length) % 24) + 1}.svg`,
    });
    setForm(blank); setEditing(false);
  };

  const f = (label, key, props = {}) => (
    <label className="field">{label}<input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} /></label>
  );

  return (
    <main className="page">
      <h1>🛡️ Admin Dashboard</h1>
      <div className="stat-grid">
        <div className="stat"><span>📦</span><b>{products.length}</b><small>Total Products</small></div>
        <div className="stat"><span>🧾</span><b>{orders.length}</b><small>Total Orders</small></div>
        <div className="stat"><span>💰</span><b>{formatINR(revenue)}</b><small>Revenue</small></div>
        <div className="stat warn"><span>⚠️</span><b>{lowStock.length}</b><small>Low Stock (&lt;30)</small></div>
      </div>

      <section className="panel">
        <h2>{editing ? `Edit Product #${form.id}` : 'Add New Product'}</h2>
        <form className="form-grid" onSubmit={submit}>
          {f('Product name', 'name', { placeholder: 'e.g. Nova Buds Pro' })}
          {f('Brand', 'brand', { placeholder: 'e.g. Nova' })}
          <label className="field">Category
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select></label>
          {f('Price (₹)', 'price', { type: 'number', min: 1 })}
          {f('MRP (₹)', 'mrp', { type: 'number', min: 1 })}
          {f('Stock', 'stock', { type: 'number', min: 0 })}
          <div className="row">
            <button className="btn btn-primary" type="submit">{editing ? 'Save Changes' : 'Add Product'}</button>
            {editing && <button className="btn" type="button" onClick={() => { setForm(blank); setEditing(false); }}>Cancel</button>}
          </div>
        </form>
      </section>

      <section className="panel">
        <h2>Products &amp; Inventory</h2>
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Rating</th><th>Actions</th></tr></thead>
          <tbody>{products.map((p) => (
            <tr key={p.id} className={p.stock < 30 ? 'low-row' : ''}>
              <td><img src={p.image} alt="" className="thumb" /> <b>{p.name}</b><br /><small className="muted">{p.brand}</small></td>
              <td>{p.category}</td><td>{formatINR(p.price)}<br /><s className="muted">{formatINR(p.mrp)}</s></td>
              <td>
                <input className="stock-input" type="number" min="0" value={stockEdits[p.id] ?? p.stock}
                  onChange={(e) => setStockEdits({ ...stockEdits, [p.id]: e.target.value })} />
                {p.stock < 30 && <span className="low-tag">Low stock</span>}
              </td>
              <td>{Number(p.rating).toFixed(1)} ★</td>
              <td><div className="row">
                <button className="btn btn-small" onClick={() => { saveProduct({ ...p, stock: +(stockEdits[p.id] ?? p.stock) }); }}>Save stock</button>
                <button className="btn btn-small" onClick={() => { setForm({ ...p }); setEditing(true); window.scrollTo(0, 300); }}>Edit</button>
                <button className="btn btn-small btn-danger" onClick={() => deleteProduct(p.id)}>Delete</button>
              </div></td>
            </tr>))}</tbody>
        </table></div>
      </section>

      <section className="panel">
        <h2>Orders</h2>
        {!orders.length ? <p className="muted">No orders yet.</p> : (
          <div className="table-wrap"><table className="table">
            <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>{orders.map((o) => (
              <tr key={o.id}>
                <td><Link to={`/orders/${o.id}`}><b>{o.id}</b></Link><br /><small className="muted">{new Date(o.placedAt).toLocaleDateString('en-IN')}</small></td>
                <td>{o.address?.name}<br /><small className="muted">{o.userEmail}</small></td>
                <td>{o.items.reduce((n, i) => n + i.qty, 0)}</td>
                <td>{formatINR(o.total)}</td>
                <td><span className={`status-badge st-${o.status.toLowerCase()}`}>{stageLabel(o.status)}</span></td>
                <td>{!['DELIVERED', 'CANCELLED'].includes(o.status)
                  ? <button className="btn btn-small" onClick={() => advanceOrder(o.id)}>Advance status →</button>
                  : <span className="muted">—</span>}</td>
              </tr>))}</tbody>
          </table></div>
        )}
      </section>
    </main>
  );
}
