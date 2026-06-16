import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/common/ProductCard';

const API = process.env.REACT_APP_API_URL?.replace('/api','') || 'http://localhost:5000';

// ── ProductDetail ─────────────────────────────────────────────────────────────
export function ProductDetail() {
  const { id } = useParams();
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty]         = useState(1);
  const [adding, setAdding]   = useState(false);
  const [added,  setAdded]    = useState(false);

  useEffect(() => {
    setLoading(true);
    api.get(`/products/${id}`)
      .then(({ data }) => setProduct(data.product))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page"><div className="container" style={{paddingTop:80}}>Loading…</div></div>;
  if (!product) return (
    <div className="page"><div className="container" style={{paddingTop:80,textAlign:'center'}}>
      <h2>Product not found</h2>
      <Link to="/products" className="btn btn-primary" style={{marginTop:16}}>Back to Products</Link>
    </div></div>
  );

  const imgSrc = product.image_url
    ? `${API}${product.image_url}`
    : `https://placehold.co/500x500/E2E8F0/94A3B8?text=${encodeURIComponent(product.name[0])}`;

  const handleAdd = async () => {
    if (!isAuthenticated) { window.location.href = '/login'; return; }
    setAdding(true);
    await addItem(product.id, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
    setAdding(false);
  };

  return (
    <div className="page">
      <div className="container" style={{paddingTop:32,paddingBottom:60}}>
        <div className="breadcrumb">
          <Link to="/">Home</Link> › <Link to="/products">Products</Link> › {product.name}
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:48,marginTop:24}}>
          <div>
            <img src={imgSrc} alt={product.name}
              style={{width:'100%',borderRadius:'var(--radius-lg)',boxShadow:'var(--shadow)'}} />
          </div>
          <div style={{display:'flex',flexDirection:'column',gap:20}}>
            {product.category_name && <span className="badge badge-primary">{product.category_name}</span>}
            <h1 style={{fontSize:28,fontWeight:800,lineHeight:1.3}}>{product.name}</h1>
            <div style={{fontSize:32,fontWeight:800,color:'var(--primary)'}}>
              ${parseFloat(product.price).toFixed(2)}
            </div>
            {product.description && (
              <p style={{color:'var(--gray-600)',lineHeight:1.7}}>{product.description}</p>
            )}
            <div style={{display:'flex',alignItems:'center',gap:12}}>
              <span style={{fontSize:14,color:'var(--gray-600)'}}>Quantity:</span>
              <div style={{display:'flex',alignItems:'center',gap:8}}>
                <button className="btn btn-secondary btn-sm" onClick={()=>setQty(q=>Math.max(1,q-1))}>−</button>
                <span style={{fontWeight:700,minWidth:32,textAlign:'center'}}>{qty}</span>
                <button className="btn btn-secondary btn-sm" onClick={()=>setQty(q=>Math.min(product.stock,q+1))}>+</button>
              </div>
              <span style={{fontSize:13,color:product.stock < 10 ? 'var(--warning)' : 'var(--success)',fontWeight:600}}>
                {product.stock === 0 ? 'Out of Stock' : product.stock < 10 ? `Only ${product.stock} left!` : 'In Stock'}
              </span>
            </div>
            <button
              className={`btn btn-lg ${added ? 'btn-success' : 'btn-primary'}`}
              style={{width:'fit-content'}}
              onClick={handleAdd}
              disabled={product.stock === 0 || adding}
            >
              {adding ? 'Adding…' : added ? '✓ Added to Cart!' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Home ──────────────────────────────────────────────────────────────────────
export function Home() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api.get('/products?limit=8&sort_by=created_at&sort_order=DESC').then(({data}) => setFeatured(data.products));
    api.get('/categories').then(({data}) => setCategories(data.categories));
  }, []);

  return (
    <div className="page">
      {/* Hero */}
      <section style={{
        background:'linear-gradient(135deg, var(--primary-dark) 0%, var(--primary) 60%, var(--accent) 100%)',
        color:'white', padding:'120px 20px 80px', textAlign:'center',
      }}>
        <div className="container">
          <h1 style={{fontSize:48,fontWeight:900,lineHeight:1.15,marginBottom:16}}>
            Shop the Best.<br/>Delivered Fast.
          </h1>
          <p style={{fontSize:18,opacity:.85,marginBottom:32,maxWidth:520,margin:'0 auto 32px'}}>
            Discover thousands of products across electronics, fashion, home, books, and more.
          </p>
          <div style={{display:'flex',gap:12,justifyContent:'center',flexWrap:'wrap'}}>
            <Link to="/products" className="btn btn-lg" style={{background:'white',color:'var(--primary)'}}>
              Shop Now →
            </Link>
            <Link to="/register" className="btn btn-lg btn-outline-primary" style={{borderColor:'white',color:'white'}}>
              Join Free
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section style={{padding:'60px 20px'}}>
          <div className="container">
            <h2 style={{fontSize:24,fontWeight:800,marginBottom:24}}>Shop by Category</h2>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))',gap:16}}>
              {categories.map(c => (
                <Link key={c.id} to={`/products?category_id=${c.id}`}
                  style={{
                    display:'block',padding:'24px 16px',textAlign:'center',
                    background:'white',borderRadius:'var(--radius)',border:'1px solid var(--gray-200)',
                    fontWeight:600,color:'var(--gray-800)',transition:'all .2s',boxShadow:'var(--shadow-sm)',
                  }}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor='var(--primary)';e.currentTarget.style.color='var(--primary)'}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--gray-200)';e.currentTarget.style.color='var(--gray-800)'}}
                >
                  <div style={{fontSize:24,marginBottom:8}}>🏷️</div>
                  {c.name}
                  <div style={{fontSize:12,color:'var(--gray-400)',marginTop:4}}>{c.product_count} items</div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featured.length > 0 && (
        <section style={{padding:'20px 20px 60px',background:'var(--gray-50)'}}>
          <div className="container">
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24}}>
              <h2 style={{fontSize:24,fontWeight:800}}>New Arrivals</h2>
              <Link to="/products" className="btn btn-outline-primary btn-sm">View All →</Link>
            </div>
            <div className="products-grid">
              {featured.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

// ── Profile ───────────────────────────────────────────────────────────────────
export function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm]   = useState({ firstName: user?.first_name||'', lastName: user?.last_name||'', email: user?.email||'' });
  const [msg,  setMsg]    = useState('');
  const [err,  setErr]    = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpdate = async (e) => {
    e.preventDefault(); setMsg(''); setErr(''); setLoading(true);
    try {
      const { data } = await api.put('/auth/profile', { firstName:form.firstName, lastName:form.lastName, email:form.email });
      setUser(data.user);
      localStorage.setItem('user', JSON.stringify(data.user));
      setMsg('Profile updated successfully.');
    } catch (e) { setErr(e.response?.data?.message || 'Update failed.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="page">
      <div className="container" style={{paddingTop:32,paddingBottom:60,maxWidth:600}}>
        <h1 className="page-title">My Profile</h1>
        {msg && <div className="alert alert-success">{msg}</div>}
        {err && <div className="alert alert-error">{err}</div>}
        <div className="card" style={{padding:28}}>
          <form onSubmit={handleUpdate}>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input className="form-input" value={form.firstName} onChange={e=>setForm(f=>({...f,firstName:e.target.value}))} />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input className="form-input" value={form.lastName} onChange={e=>setForm(f=>({...f,lastName:e.target.value}))} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} />
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Saving…' : 'Save Changes'}
            </button>
          </form>
        </div>
        <div style={{marginTop:24}}>
          <Link to="/orders" className="btn btn-secondary">View My Orders</Link>
        </div>
      </div>
    </div>
  );
}

// ── OrderDetail ───────────────────────────────────────────────────────────────
export function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const statusColors = { PENDING:'badge-warning',CONFIRMED:'badge-primary',SHIPPED:'badge-primary',DELIVERED:'badge-success',CANCELLED:'badge-danger' };

  useEffect(() => {
    api.get(`/orders/${id}`).then(({data})=>setOrder(data.order)).finally(()=>setLoading(false));
  }, [id]);

  if (loading) return <div className="page"><div className="container" style={{paddingTop:80}}>Loading…</div></div>;
  if (!order)  return <div className="page"><div className="container" style={{paddingTop:80}}>Order not found.</div></div>;

  return (
    <div className="page">
      <div className="container" style={{paddingTop:32,paddingBottom:60,maxWidth:700}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24,flexWrap:'wrap',gap:12}}>
          <h1 className="page-title" style={{marginBottom:0}}>Order #{order.id}</h1>
          <span className={`badge ${statusColors[order.status]||'badge-gray'}`} style={{fontSize:13,padding:'6px 14px'}}>
            {order.status}
          </span>
        </div>
        <div className="card" style={{padding:24,marginBottom:16}}>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginBottom:20}}>
            <div><div style={{fontSize:12,color:'var(--gray-400)'}}>Order Date</div>
              <div style={{fontWeight:600}}>{new Date(order.created_at).toLocaleString()}</div></div>
            <div><div style={{fontSize:12,color:'var(--gray-400)'}}>Shipping To</div>
              <div style={{fontWeight:600}}>{order.shipping_address}</div></div>
          </div>
          <table style={{width:'100%',borderCollapse:'collapse'}}>
            <thead>
              <tr style={{borderBottom:'2px solid var(--gray-200)',textAlign:'left'}}>
                <th style={{padding:'8px 0',fontSize:13,color:'var(--gray-600)'}}>Product</th>
                <th style={{padding:'8px 0',fontSize:13,color:'var(--gray-600)',textAlign:'center'}}>Qty</th>
                <th style={{padding:'8px 0',fontSize:13,color:'var(--gray-600)',textAlign:'right'}}>Price</th>
                <th style={{padding:'8px 0',fontSize:13,color:'var(--gray-600)',textAlign:'right'}}>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.items?.map(i => (
                <tr key={i.id} style={{borderBottom:'1px solid var(--gray-100)'}}>
                  <td style={{padding:'10px 0',fontWeight:500}}>{i.product_name}</td>
                  <td style={{padding:'10px 0',textAlign:'center'}}>{i.quantity}</td>
                  <td style={{padding:'10px 0',textAlign:'right'}}>${parseFloat(i.unit_price).toFixed(2)}</td>
                  <td style={{padding:'10px 0',textAlign:'right',fontWeight:700}}>${(parseFloat(i.unit_price)*i.quantity).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{display:'flex',justifyContent:'flex-end',marginTop:16,fontSize:20,fontWeight:800,color:'var(--primary)'}}>
            Total: ${parseFloat(order.total_amount).toFixed(2)}
          </div>
        </div>
        <Link to="/orders" className="btn btn-secondary">← Back to Orders</Link>
      </div>
    </div>
  );
}

// ── NotFound ──────────────────────────────────────────────────────────────────
export function NotFound() {
  return (
    <div className="page" style={{display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',gap:16,textAlign:'center',paddingTop:100}}>
      <div style={{fontSize:80}}>😕</div>
      <h1 style={{fontSize:40,fontWeight:900,color:'var(--gray-800)'}}>404</h1>
      <p style={{color:'var(--gray-600)',fontSize:16}}>Oops! The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn btn-primary btn-lg">Go Home</Link>
    </div>
  );
}
