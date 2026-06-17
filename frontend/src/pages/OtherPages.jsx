import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/common/ProductCard';

const API_BASE = process.env.REACT_APP_API_URL
  ? process.env.REACT_APP_API_URL.replace('/api', '')
  : 'http://localhost:5000';

const STATUS_BADGE = {
  PENDING:   'badge-warning',
  CONFIRMED: 'badge-primary',
  SHIPPED:   'badge-primary',
  DELIVERED: 'badge-success',
  CANCELLED: 'badge-danger',
};

// ─────────────────────────────────────────────────────────────────────────────
// HOME PAGE
// ─────────────────────────────────────────────────────────────────────────────
export function Home() {
  const [featured,   setFeatured]   = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api.get('/products?limit=8&sort_by=created_at&sort_order=DESC')
      .then(({ data }) => setFeatured(data.products))
      .catch(() => {});
    api.get('/categories')
      .then(({ data }) => setCategories(data.categories))
      .catch(() => {});
  }, []);

  return (
    <div className="page">
      {/* Hero */}
      <section className="hero-section">
        <div className="container" style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <h1 className="hero-title">
            Shop the Best.<br />Delivered Fast.
          </h1>
          <p className="hero-sub">
            Discover thousands of products across electronics, fashion, home, books, and more.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/products" className="btn btn-lg hero-btn-primary">Shop Now →</Link>
            <Link to="/register" className="btn btn-lg hero-btn-outline">Join Free</Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section style={{ padding: '60px 20px', background: 'var(--white)' }}>
          <div className="container">
            <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 24, color: 'var(--gray-800)' }}>
              Shop by Category
            </h2>
            <div className="categories-grid">
              {categories.map(c => (
                <Link key={c.id} to={`/products?category_id=${c.id}`} className="category-card">
                  <div style={{ fontSize: 28, marginBottom: 8 }}>🏷️</div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{c.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--gray-400)', marginTop: 3 }}>
                    {c.product_count} items
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featured.length > 0 && (
        <section style={{ padding: '20px 20px 60px', background: 'var(--gray-50)' }}>
          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 style={{ fontSize: 24, fontWeight: 800, color: 'var(--gray-800)' }}>New Arrivals</h2>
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

// ─────────────────────────────────────────────────────────────────────────────
// PRODUCT DETAIL PAGE
// ─────────────────────────────────────────────────────────────────────────────
export function ProductDetail() {
  const { id }               = useParams();
  const { addItem }          = useCart();
  const { isAuthenticated }  = useAuth();
  const navigate             = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty,     setQty]     = useState(1);
  const [adding,  setAdding]  = useState(false);
  const [added,   setAdded]   = useState(false);
  const [error,   setError]   = useState('');

  useEffect(() => {
    setLoading(true);
    api.get(`/products/${id}`)
      .then(({ data }) => setProduct(data.product))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    setAdding(true);
    setError('');
    try {
      await addItem(product.id, qty);
      setAdded(true);
      setTimeout(() => setAdded(false), 2500);
    } catch (e) {
      setError('Could not add to cart. Please try again.');
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="container" style={{ paddingTop: 80 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48 }}>
            <div className="skeleton" style={{ height: 420, borderRadius: 'var(--radius-lg)' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="skeleton" style={{ height: 24, width: '60%' }} />
              <div className="skeleton" style={{ height: 40, width: '80%' }} />
              <div className="skeleton" style={{ height: 48, width: '40%' }} />
              <div className="skeleton" style={{ height: 80 }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page">
        <div className="container" style={{ paddingTop: 80, textAlign: 'center' }}>
          <div style={{ fontSize: 60, marginBottom: 16 }}>😕</div>
          <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Product not found</h2>
          <Link to="/products" className="btn btn-primary" style={{ marginTop: 16 }}>
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  const imgSrc = product.image_url
    ? `${API_BASE}${product.image_url}`
    : `https://placehold.co/500x500/E2E8F0/94A3B8?text=${encodeURIComponent(product.name[0])}`;

  return (
    <div className="page">
      <div className="container" style={{ paddingTop: 32, paddingBottom: 60 }}>

        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link to="/">Home</Link>
          {' › '}
          <Link to="/products">Products</Link>
          {' › '}
          <span style={{ color: 'var(--gray-800)' }}>{product.name}</span>
        </div>

        <div className="product-detail-grid">
          {/* Image */}
          <div>
            <img
              src={imgSrc}
              alt={product.name}
              style={{ width: '100%', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow)' }}
            />
          </div>

          {/* Info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {product.category_name && (
              <span className="badge badge-primary" style={{ alignSelf: 'flex-start' }}>
                {product.category_name}
              </span>
            )}
            <h1 style={{ fontSize: 28, fontWeight: 800, lineHeight: 1.3, color: 'var(--gray-800)' }}>
              {product.name}
            </h1>
            <div style={{ fontSize: 34, fontWeight: 900, color: 'var(--primary)' }}>
              ${parseFloat(product.price).toFixed(2)}
            </div>
            {product.description && (
              <p style={{ color: 'var(--gray-600)', lineHeight: 1.75, fontSize: 15 }}>
                {product.description}
              </p>
            )}

            {/* Stock status */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {product.stock === 0 ? (
                <span className="badge badge-danger">Out of Stock</span>
              ) : product.stock < 10 ? (
                <span className="badge badge-warning">Only {product.stock} left!</span>
              ) : (
                <span className="badge badge-success">In Stock ({product.stock})</span>
              )}
            </div>

            {/* Quantity selector */}
            {product.stock > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--gray-600)' }}>Qty:</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                  >−</button>
                  <span style={{ fontWeight: 700, minWidth: 32, textAlign: 'center', fontSize: 16 }}>
                    {qty}
                  </span>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                  >+</button>
                </div>
              </div>
            )}

            {error && <div className="alert alert-error">{error}</div>}

            <button
              className={`btn btn-lg ${added ? 'btn-success' : 'btn-primary'}`}
              style={{ alignSelf: 'flex-start', minWidth: 200 }}
              onClick={handleAddToCart}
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

// ─────────────────────────────────────────────────────────────────────────────
// PROFILE PAGE
// ─────────────────────────────────────────────────────────────────────────────
export function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm]   = useState({
    firstName: user?.first_name || '',
    lastName:  user?.last_name  || '',
    email:     user?.email      || '',
  });
  const [msg,     setMsg]     = useState('');
  const [err,     setErr]     = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setMsg(''); setErr(''); setLoading(true);
    try {
      const { data } = await api.put('/auth/profile', {
        firstName: form.firstName,
        lastName:  form.lastName,
        email:     form.email,
      });
      setUser(data.user);
      localStorage.setItem('user', JSON.stringify(data.user));
      setMsg('Profile updated successfully.');
    } catch (e) {
      setErr(e.response?.data?.message || 'Update failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="container" style={{ paddingTop: 32, paddingBottom: 60, maxWidth: 600, margin: '0 auto' }}>
        <h1 className="page-title">My Profile</h1>

        {msg && <div className="alert alert-success">{msg}</div>}
        {err && <div className="alert alert-error">{err}</div>}

        <div className="card" style={{ padding: 28, marginBottom: 20 }}>
          <form onSubmit={handleUpdate}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input
                  className="form-input"
                  value={form.firstName}
                  onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input
                  className="form-input"
                  value={form.lastName}
                  onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                className="form-input"
                type="email"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                required
              />
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Saving…' : 'Save Changes'}
            </button>
          </form>
        </div>

        <Link to="/orders" className="btn btn-secondary">📦 View My Orders</Link>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ORDER DETAIL PAGE
// ─────────────────────────────────────────────────────────────────────────────
export function OrderDetail() {
  const { id }                = useParams();
  const [order,   setOrder]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    api.get(`/orders/${id}`)
      .then(({ data }) => setOrder(data.order))
      .catch(() => setError('Could not load order details.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="page">
        <div className="container" style={{ paddingTop: 80, textAlign: 'center' }}>
          Loading order…
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="page">
        <div className="container" style={{ paddingTop: 80, textAlign: 'center' }}>
          <p style={{ color: 'var(--danger)', marginBottom: 16 }}>{error || 'Order not found.'}</p>
          <Link to="/orders" className="btn btn-secondary">Back to Orders</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container" style={{ paddingTop: 32, paddingBottom: 60, maxWidth: 720, margin: '0 auto' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <h1 className="page-title" style={{ marginBottom: 0 }}>Order #{order.id}</h1>
          <span className={`badge ${STATUS_BADGE[order.status] || 'badge-gray'}`}
            style={{ fontSize: 13, padding: '6px 16px' }}>
            {order.status}
          </span>
        </div>

        {/* Meta */}
        <div className="card" style={{ padding: 24, marginBottom: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--gray-400)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '.06em' }}>
                Order Date
              </div>
              <div style={{ fontWeight: 600 }}>
                {new Date(order.created_at).toLocaleString('en-US', {
                  year: 'numeric', month: 'long', day: 'numeric',
                  hour: '2-digit', minute: '2-digit',
                })}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--gray-400)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '.06em' }}>
                Shipping Address
              </div>
              <div style={{ fontWeight: 600 }}>{order.shipping_address}</div>
            </div>
          </div>

          {/* Items table */}
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--gray-200)' }}>
                {['Product', 'Qty', 'Unit Price', 'Subtotal'].map(h => (
                  <th key={h} style={{
                    padding: '8px 0', fontSize: 12, fontWeight: 700,
                    color: 'var(--gray-500)', textAlign: h === 'Product' ? 'left' : 'right',
                    textTransform: 'uppercase', letterSpacing: '.04em',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {order.items?.map(item => (
                <tr key={item.id} style={{ borderBottom: '1px solid var(--gray-100)' }}>
                  <td style={{ padding: '12px 0', fontWeight: 500 }}>{item.product_name}</td>
                  <td style={{ padding: '12px 0', textAlign: 'right', color: 'var(--gray-600)' }}>
                    {item.quantity}
                  </td>
                  <td style={{ padding: '12px 0', textAlign: 'right', color: 'var(--gray-600)' }}>
                    ${parseFloat(item.unit_price).toFixed(2)}
                  </td>
                  <td style={{ padding: '12px 0', textAlign: 'right', fontWeight: 700 }}>
                    ${(parseFloat(item.unit_price) * item.quantity).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{
            display: 'flex', justifyContent: 'flex-end',
            marginTop: 16, fontSize: 20, fontWeight: 900,
            color: 'var(--primary)',
          }}>
            Total: ${parseFloat(order.total_amount).toFixed(2)}
          </div>
        </div>

        <Link to="/orders" className="btn btn-secondary">← Back to Orders</Link>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 404 NOT FOUND PAGE
// ─────────────────────────────────────────────────────────────────────────────
export function NotFound() {
  return (
    <div className="page" style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexDirection: 'column', gap: 16, textAlign: 'center', paddingTop: 100,
    }}>
      <div style={{ fontSize: 80 }}>😕</div>
      <h1 style={{ fontSize: 48, fontWeight: 900, color: 'var(--gray-800)' }}>404</h1>
      <p style={{ color: 'var(--gray-600)', fontSize: 17, maxWidth: 360 }}>
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/" className="btn btn-primary btn-lg" style={{ marginTop: 8 }}>
        Go Home
      </Link>
    </div>
  );
}
