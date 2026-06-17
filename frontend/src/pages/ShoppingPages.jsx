import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useCart } from '../context/CartContext';

const API_BASE = process.env.REACT_APP_API_URL
  ? process.env.REACT_APP_API_URL.replace('/api', '')
  : 'http://localhost:5000';

// ─────────────────────────────────────────────────────────────────────────────
// CART PAGE
// ─────────────────────────────────────────────────────────────────────────────
export function Cart() {
  const { items, total, updateItem, removeItem, clearCart, loading } = useCart();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="page">
        <div className="container" style={{ paddingTop: 80, textAlign: 'center' }}>
          Loading cart…
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="page">
        <div className="container" style={{ paddingTop: 80, textAlign: 'center' }}>
          <div style={{ fontSize: 60, marginBottom: 16 }}>🛒</div>
          <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Your cart is empty</h2>
          <p style={{ color: 'var(--gray-600)', marginBottom: 24 }}>
            Start shopping to add items to your cart.
          </p>
          <Link to="/products" className="btn btn-primary btn-lg">Browse Products</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container" style={{ paddingTop: 32, paddingBottom: 60 }}>
        <h1 className="page-title">Shopping Cart</h1>

        <div className="cart-layout">
          {/* Cart Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {items.map(item => {
              const imgSrc = item.image_url
                ? `${API_BASE}${item.image_url}`
                : `https://placehold.co/80x80/E2E8F0/94A3B8?text=IMG`;
              return (
                <div key={item.id} className="card cart-item-row">
                  <img src={imgSrc} alt={item.name} className="cart-item-img" />
                  <div style={{ flex: 1 }}>
                    <Link
                      to={`/products/${item.product_id}`}
                      style={{ fontWeight: 600, color: 'var(--gray-800)', fontSize: 15 }}
                    >
                      {item.name}
                    </Link>
                    <div style={{ color: 'var(--primary)', fontWeight: 700, marginTop: 4 }}>
                      ${parseFloat(item.price).toFixed(2)}
                    </div>
                  </div>
                  <div className="qty-controls">
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => updateItem(item.id, item.quantity - 1)}
                    >−</button>
                    <span style={{ fontWeight: 700, minWidth: 28, textAlign: 'center' }}>
                      {item.quantity}
                    </span>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => updateItem(item.id, item.quantity + 1)}
                    >+</button>
                  </div>
                  <div style={{ fontWeight: 700, minWidth: 72, textAlign: 'right' }}>
                    ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                  </div>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => removeItem(item.id)}
                    aria-label="Remove item"
                  >✕</button>
                </div>
              );
            })}

            <button
              className="btn btn-secondary btn-sm"
              style={{ alignSelf: 'flex-start', marginTop: 4 }}
              onClick={clearCart}
            >
              Clear Cart
            </button>
          </div>

          {/* Order Summary */}
          <div className="card order-summary">
            <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Order Summary</h3>
            <div className="summary-row">
              <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <div className="summary-row" style={{ color: 'var(--gray-600)' }}>
              <span>Shipping</span>
              <span style={{ color: 'var(--success)', fontWeight: 600 }}>Free</span>
            </div>
            <hr style={{ margin: '14px 0', borderColor: 'var(--gray-200)' }} />
            <div className="summary-row" style={{ fontSize: 19, fontWeight: 800 }}>
              <span>Total</span>
              <span style={{ color: 'var(--primary)' }}>${total.toFixed(2)}</span>
            </div>
            <button
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: 20 }}
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout →
            </button>
            <Link
              to="/products"
              className="btn btn-secondary btn-sm"
              style={{ width: '100%', textAlign: 'center', marginTop: 10 }}
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CHECKOUT PAGE
// ─────────────────────────────────────────────────────────────────────────────
export function Checkout() {
  const { items, total } = useCart();
  const navigate           = useNavigate();
  const [address, setAddress] = useState('');
  const [notes,   setNotes]   = useState('');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  // Redirect if cart is empty
  useEffect(() => {
    if (items.length === 0) navigate('/cart');
  }, [items, navigate]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/orders', {
        shippingAddress: address,
        notes: notes || undefined,
      });
      navigate(`/orders/${data.orderId}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="container" style={{ paddingTop: 32, paddingBottom: 60, maxWidth: 700, margin: '0 auto' }}>
        <h1 className="page-title">Checkout</h1>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handlePlaceOrder} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Shipping */}
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Shipping Information</h3>
            <div className="form-group">
              <label className="form-label">Shipping Address *</label>
              <textarea
                className="form-input"
                rows={3}
                required
                placeholder="Street, City, Country, Postal Code"
                value={address}
                onChange={e => setAddress(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Order Notes (optional)</label>
              <textarea
                className="form-input"
                rows={2}
                placeholder="Any special instructions?"
                value={notes}
                onChange={e => setNotes(e.target.value)}
              />
            </div>
          </div>

          {/* Summary */}
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontWeight: 700, marginBottom: 14 }}>Order Summary</h3>
            {items.map(i => (
              <div
                key={i.id}
                style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14 }}
              >
                <span style={{ color: 'var(--gray-700)' }}>{i.name} × {i.quantity}</span>
                <span style={{ fontWeight: 600 }}>
                  ${(parseFloat(i.price) * i.quantity).toFixed(2)}
                </span>
              </div>
            ))}
            <hr style={{ margin: '12px 0', borderColor: 'var(--gray-200)' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 18 }}>
              <span>Total</span>
              <span style={{ color: 'var(--primary)' }}>${total.toFixed(2)}</span>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? 'Placing Order…' : `Place Order — $${total.toFixed(2)}`}
          </button>

        </form>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ORDER HISTORY PAGE
// ─────────────────────────────────────────────────────────────────────────────
const STATUS_BADGE = {
  PENDING:   'badge-warning',
  CONFIRMED: 'badge-primary',
  SHIPPED:   'badge-primary',
  DELIVERED: 'badge-success',
  CANCELLED: 'badge-danger',
};

export function OrderHistory() {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    api.get('/orders/my')
      .then(({ data }) => setOrders(data.orders))
      .catch(() => setError('Failed to load orders.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="page">
        <div className="container" style={{ paddingTop: 80, textAlign: 'center' }}>
          Loading orders…
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container" style={{ paddingTop: 32, paddingBottom: 60 }}>
        <h1 className="page-title">My Orders</h1>

        {error && <div className="alert alert-error">{error}</div>}

        {orders.length === 0 ? (
          <div style={{ textAlign: 'center', paddingTop: 60 }}>
            <div style={{ fontSize: 60, marginBottom: 16 }}>📦</div>
            <p style={{ color: 'var(--gray-600)', fontSize: 16, marginBottom: 24 }}>
              You haven't placed any orders yet.
            </p>
            <Link to="/products" className="btn btn-primary btn-lg">Start Shopping</Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {orders.map(o => (
              <div key={o.id} className="card order-row">
                <div>
                  <div style={{ fontSize: 11, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '.06em' }}>
                    Order
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>#{o.id}</div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, color: 'var(--gray-400)' }}>Date</div>
                  <div style={{ fontWeight: 500 }}>
                    {new Date(o.created_at).toLocaleDateString('en-US', {
                      year: 'numeric', month: 'short', day: 'numeric',
                    })}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--gray-400)' }}>Total</div>
                  <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: 16 }}>
                    ${parseFloat(o.total_amount).toFixed(2)}
                  </div>
                </div>
                <span className={`badge ${STATUS_BADGE[o.status] || 'badge-gray'}`}>
                  {o.status}
                </span>
                <Link to={`/orders/${o.id}`} className="btn btn-secondary btn-sm">
                  View Details →
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
