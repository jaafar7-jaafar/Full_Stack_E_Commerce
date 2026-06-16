import React, { useState, useEffect } from 'react';
import { Link, Outlet, NavLink } from 'react-router-dom';
import api from '../../api/axios';
import './Admin.css';

// ── Admin Layout ──────────────────────────────────────────────────────────────
export function AdminLayout() {
  const navItems = [
    { to: '/admin',            label: '📊 Dashboard',  end: true },
    { to: '/admin/products',   label: '📦 Products' },
    { to: '/admin/categories', label: '🏷️  Categories' },
    { to: '/admin/orders',     label: '📋 Orders' },
    { to: '/admin/users',      label: '👥 Users' },
  ];
  return (
    <div className="admin-layout page">
      <aside className="admin-sidebar">
        <div className="admin-brand">⚙️ Admin Panel</div>
        <nav>
          {navItems.map(i => (
            <NavLink key={i.to} to={i.to} end={i.end}
              className={({isActive}) => `admin-nav-link ${isActive ? 'active' : ''}`}>
              {i.label}
            </NavLink>
          ))}
        </nav>
        <Link to="/" className="admin-nav-link" style={{marginTop:'auto',color:'var(--gray-400)'}}>
          ← Back to Store
        </Link>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}

// ── Admin Dashboard ───────────────────────────────────────────────────────────
export function AdminDashboard() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/metrics').then(({ data }) => setMetrics(data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div>Loading metrics…</div>;

  const statCards = [
    { label: 'Total Customers', value: metrics.totalUsers,    color: '#1E40AF', icon: '👥' },
    { label: 'Total Orders',    value: metrics.totalOrders,   color: '#10B981', icon: '📋' },
    { label: 'Revenue',         value: `$${parseFloat(metrics.totalRevenue).toFixed(2)}`, color: '#F59E0B', icon: '💰' },
    { label: 'Active Products', value: metrics.totalProducts, color: '#7C3AED', icon: '📦' },
  ];

  return (
    <div>
      <h1 className="admin-page-title">Dashboard</h1>
      <div className="stats-grid">
        {statCards.map(s => (
          <div key={s.label} className="stat-card card">
            <div className="stat-icon" style={{ background: `${s.color}15`, color: s.color }}>{s.icon}</div>
            <div>
              <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginTop: 24 }}>
        {/* Recent orders */}
        <div className="card" style={{ padding: 20 }}>
          <h3 className="admin-section-title">Recent Orders</h3>
          <table className="admin-table">
            <thead><tr><th>#</th><th>Customer</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>
              {metrics.recentOrders.map(o => (
                <tr key={o.id}>
                  <td>#{o.id}</td>
                  <td>{o.first_name} {o.last_name}</td>
                  <td style={{ fontWeight: 700, color: 'var(--primary)' }}>${parseFloat(o.total_amount).toFixed(2)}</td>
                  <td><span className={`badge badge-${o.status === 'DELIVERED' ? 'success' : o.status === 'CANCELLED' ? 'danger' : 'warning'}`}>{o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          <Link to="/admin/orders" className="btn btn-secondary btn-sm" style={{ marginTop: 12 }}>View All Orders →</Link>
        </div>

        {/* Low stock */}
        <div className="card" style={{ padding: 20 }}>
          <h3 className="admin-section-title">⚠️ Low Stock Alerts</h3>
          {metrics.lowStockProducts.length === 0 ? (
            <p style={{ color: 'var(--gray-600)', fontSize: 14 }}>All products well-stocked! ✅</p>
          ) : (
            <table className="admin-table">
              <thead><tr><th>Product</th><th>Stock</th></tr></thead>
              <tbody>
                {metrics.lowStockProducts.map(p => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td><span className={`badge ${p.stock === 0 ? 'badge-danger' : 'badge-warning'}`}>{p.stock}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Admin Products ────────────────────────────────────────────────────────────
export function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [modal, setModal]       = useState(null); // null | 'create' | product obj
  const [form, setForm]         = useState({ name:'', description:'', price:'', stock:'', categoryId:'', image: null });
  const [categories, setCategories] = useState([]);
  const [saving, setSaving]     = useState(false);
  const [error, setError]       = useState('');
  const API_BASE = process.env.REACT_APP_API_URL?.replace('/api','') || 'http://localhost:5000';

  const fetchAll = () => {
    setLoading(true);
    Promise.all([
      api.get('/products/admin/all'),
      api.get('/categories'),
    ]).then(([p, c]) => {
      setProducts(p.data.products);
      setCategories(c.data.categories);
    }).finally(() => setLoading(false));
  };
  useEffect(fetchAll, []);

  const openCreate = () => { setForm({ name:'', description:'', price:'', stock:'', categoryId:'', image:null }); setModal('create'); setError(''); };
  const openEdit   = (p) => { setForm({ name:p.name, description:p.description||'', price:p.price, stock:p.stock, categoryId:p.category_id, image:null }); setModal(p); setError(''); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k,v]) => { if (v !== null && v !== '') fd.append(k, v); });
      if (modal === 'create') {
        await api.post('/products', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await api.put(`/products/${modal.id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      setModal(null); fetchAll();
    } catch (err) { setError(err.response?.data?.message || 'Save failed.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Deactivate this product?')) return;
    await api.delete(`/products/${id}`); fetchAll();
  };

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <h1 className="admin-page-title" style={{ marginBottom:0 }}>Products</h1>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Product</button>
      </div>

      {loading ? <p>Loading…</p> : (
        <div className="card">
          <table className="admin-table">
            <thead><tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td><img src={p.image_url ? `${API_BASE}${p.image_url}` : 'https://placehold.co/40x40'} alt="" style={{ width:40,height:40,objectFit:'cover',borderRadius:4 }} /></td>
                  <td style={{ fontWeight:600 }}>{p.name}</td>
                  <td>{p.category_name}</td>
                  <td style={{ color:'var(--primary)',fontWeight:700 }}>${parseFloat(p.price).toFixed(2)}</td>
                  <td>{p.stock}</td>
                  <td><span className={`badge ${p.is_active ? 'badge-success' : 'badge-danger'}`}>{p.is_active ? 'Active' : 'Inactive'}</span></td>
                  <td style={{ display:'flex', gap:6 }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)}>Edit</button>
                    <button className="btn btn-danger btn-sm"   onClick={() => handleDelete(p.id)}>Deactivate</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal-box card" onClick={e => e.stopPropagation()}>
            <h3 style={{ fontWeight:700, marginBottom:16 }}>{modal === 'create' ? 'Add Product' : 'Edit Product'}</h3>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSave}>
              <div className="form-group"><label className="form-label">Name *</label>
                <input className="form-input" required value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} /></div>
              <div className="form-group"><label className="form-label">Description</label>
                <textarea className="form-input" rows={2} value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} /></div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <div className="form-group"><label className="form-label">Price *</label>
                  <input className="form-input" type="number" step="0.01" min="0" required value={form.price} onChange={e=>setForm(f=>({...f,price:e.target.value}))} /></div>
                <div className="form-group"><label className="form-label">Stock *</label>
                  <input className="form-input" type="number" min="0" required value={form.stock} onChange={e=>setForm(f=>({...f,stock:e.target.value}))} /></div>
              </div>
              <div className="form-group"><label className="form-label">Category *</label>
                <select className="form-input" required value={form.categoryId} onChange={e=>setForm(f=>({...f,categoryId:e.target.value}))}>
                  <option value="">Select category…</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select></div>
              <div className="form-group"><label className="form-label">Image</label>
                <input type="file" className="form-input" accept="image/*" onChange={e=>setForm(f=>({...f,image:e.target.files[0]}))} /></div>
              <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Product'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Admin Orders ──────────────────────────────────────────────────────────────
export function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const STATUSES = ['PENDING','CONFIRMED','SHIPPED','DELIVERED','CANCELLED'];

  const fetchOrders = () => {
    setLoading(true);
    const q = statusFilter ? `?status=${statusFilter}` : '';
    api.get(`/orders/all${q}`).then(({data}) => setOrders(data.orders)).finally(()=>setLoading(false));
  };
  useEffect(fetchOrders, [statusFilter]);

  const updateStatus = async (id, status) => {
    await api.put(`/orders/${id}/status`, { status });
    fetchOrders();
  };

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20, flexWrap:'wrap', gap:10 }}>
        <h1 className="admin-page-title" style={{ marginBottom:0 }}>Orders</h1>
        <select className="form-input" style={{ width:'auto' }} value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {loading ? <p>Loading…</p> : (
        <div className="card">
          <table className="admin-table">
            <thead><tr><th>#</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th><th>Update Status</th></tr></thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id}>
                  <td style={{ fontWeight:700 }}>#{o.id}</td>
                  <td>{o.first_name} {o.last_name}<br/><span style={{ fontSize:12,color:'var(--gray-400)' }}>{o.email}</span></td>
                  <td style={{ fontSize:13 }}>{new Date(o.created_at).toLocaleDateString()}</td>
                  <td style={{ fontWeight:700,color:'var(--primary)' }}>${parseFloat(o.total_amount).toFixed(2)}</td>
                  <td><span className={`badge badge-${o.status==='DELIVERED'?'success':o.status==='CANCELLED'?'danger':'warning'}`}>{o.status}</span></td>
                  <td>
                    <select className="form-input" style={{ fontSize:12,padding:'4px 8px' }}
                      value={o.status} onChange={e=>updateStatus(o.id, e.target.value)}>
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── Admin Users ───────────────────────────────────────────────────────────────
export function AdminUsers() {
  const [users, setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = () => {
    api.get('/admin/users').then(({data}) => setUsers(data.users)).finally(()=>setLoading(false));
  };
  useEffect(fetchUsers, []);

  const toggleUser = async (id) => {
    await api.put(`/admin/users/${id}/toggle`); fetchUsers();
  };

  return (
    <div>
      <h1 className="admin-page-title">Users</h1>
      {loading ? <p>Loading…</p> : (
        <div className="card">
          <table className="admin-table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td style={{ fontWeight:600 }}>{u.first_name} {u.last_name}</td>
                  <td style={{ fontSize:13 }}>{u.email}</td>
                  <td><span className={`badge ${u.role==='ADMIN'?'badge-primary':'badge-gray'}`}>{u.role}</span></td>
                  <td style={{ fontSize:13 }}>{new Date(u.created_at).toLocaleDateString()}</td>
                  <td><span className={`badge ${u.is_active?'badge-success':'badge-danger'}`}>{u.is_active?'Active':'Inactive'}</span></td>
                  <td>
                    <button className={`btn btn-sm ${u.is_active?'btn-danger':'btn-success'}`} onClick={()=>toggleUser(u.id)}>
                      {u.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── Admin Categories ──────────────────────────────────────────────────────────
export function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [modal, setModal]   = useState(null);
  const [form,  setForm]    = useState({ name:'', description:'' });
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState('');

  const fetchCats = () => api.get('/categories').then(({data})=>setCategories(data.categories));
  useEffect(() => { fetchCats(); }, []);

  const openCreate = () => { setForm({ name:'',description:'' }); setModal('create'); setError(''); };
  const openEdit   = (c) => { setForm({ name:c.name, description:c.description||'' }); setModal(c); setError(''); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      if (modal === 'create') await api.post('/categories', form);
      else await api.put(`/categories/${modal.id}`, form);
      setModal(null); fetchCats();
    } catch (err) { setError(err.response?.data?.message || 'Save failed.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try { await api.delete(`/categories/${id}`); fetchCats(); }
    catch (err) { alert(err.response?.data?.message || 'Delete failed.'); }
  };

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <h1 className="admin-page-title" style={{ marginBottom:0 }}>Categories</h1>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Category</button>
      </div>
      <div className="card">
        <table className="admin-table">
          <thead><tr><th>Name</th><th>Slug</th><th>Products</th><th>Actions</th></tr></thead>
          <tbody>
            {categories.map(c => (
              <tr key={c.id}>
                <td style={{ fontWeight:600 }}>{c.name}</td>
                <td style={{ color:'var(--gray-400)',fontSize:13 }}>{c.slug}</td>
                <td>{c.product_count}</td>
                <td style={{ display:'flex',gap:6 }}>
                  <button className="btn btn-secondary btn-sm" onClick={()=>openEdit(c)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={()=>handleDelete(c.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal && (
        <div className="modal-overlay" onClick={()=>setModal(null)}>
          <div className="modal-box card" onClick={e=>e.stopPropagation()}>
            <h3 style={{ fontWeight:700,marginBottom:16 }}>{modal==='create'?'Add Category':'Edit Category'}</h3>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSave}>
              <div className="form-group"><label className="form-label">Name *</label>
                <input className="form-input" required value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} /></div>
              <div className="form-group"><label className="form-label">Description</label>
                <textarea className="form-input" rows={2} value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} /></div>
              <div style={{ display:'flex',gap:10,justifyContent:'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={()=>setModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving?'Saving…':'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
