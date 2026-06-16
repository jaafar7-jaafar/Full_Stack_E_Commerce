// ── Cart.jsx ──────────────────────────────────────────────────────────────────
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const API = process.env.REACT_APP_API_URL?.replace('/api','') || 'http://localhost:5000';

export function Cart() {
  const { items, total, updateItem, removeItem, clearCart, loading } = useCart();
  const navigate = useNavigate();

  if (loading) return <div className="page"><div className="container" style={{paddingTop:80,textAlign:'center'}}>Loading cart…</div></div>;

  if (items.length === 0) return (
    <div className="page">
      <div className="container" style={{paddingTop:80,textAlign:'center'}}>
        <h2>Your cart is empty</h2>
        <p style={{marginTop:8,color:'var(--gray-600)'}}>Start shopping to add items to your cart.</p>
        <Link to="/products" className="btn btn-primary" style={{marginTop:20}}>Browse Products</Link>
      </div>
    </div>
  );

  return (
    <div className="page">
      <div className="container" style={{paddingTop:32,paddingBottom:60}}>
        <h1 className="page-title">Shopping Cart</h1>
        <div style={{display:'grid',gridTemplateColumns:'1fr 320px',gap:28,alignItems:'start'}}>

          {/* Items */}
          <div style={{display:'flex',flexDirection:'column',gap:12}}>
            {items.map(item => (
              <div key={item.id} className="card" style={{display:'flex',gap:16,padding:16,alignItems:'center'}}>
                <img
                  src={item.image_url ? `${API}${item.image_url}` : `https://placehold.co/80x80/E2E8F0/94A3B8?text=IMG`}
                  alt={item.name} style={{width:80,height:80,objectFit:'cover',borderRadius:'var(--radius-sm)'}}
                />
                <div style={{flex:1}}>
                  <Link to={`/products/${item.product_id}`} style={{fontWeight:600,color:'var(--gray-800)'}}>
                    {item.name}
                  </Link>
                  <div style={{color:'var(--primary)',fontWeight:700,marginTop:4}}>${parseFloat(item.price).toFixed(2)}</div>
                </div>
                <div style={{display:'flex',alignItems:'center',gap:8}}>
                  <button className="btn btn-secondary btn-sm" onClick={() => updateItem(item.id, item.quantity-1)}>−</button>
                  <span style={{fontWeight:600,minWidth:24,textAlign:'center'}}>{item.quantity}</span>
                  <button className="btn btn-secondary btn-sm" onClick={() => updateItem(item.id, item.quantity+1)}>+</button>
                </div>
                <div style={{fontWeight:700,minWidth:70,textAlign:'right'}}>
                  ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                </div>
                <button className="btn btn-danger btn-sm" onClick={() => removeItem(item.id)}>✕</button>
              </div>
            ))}
            <button className="btn btn-secondary btn-sm" style={{alignSelf:'flex-start'}} onClick={clearCart}>
              Clear Cart
            </button>
          </div>

          {/* Summary */}
          <div className="card" style={{padding:24,position:'sticky',top:80}}>
            <h3 style={{fontWeight:700,marginBottom:16}}>Order Summary</h3>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}>
              <span>Subtotal ({items.reduce((s,i)=>s+i.quantity,0)} items)</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:8,color:'var(--gray-600)'}}>
              <span>Shipping</span><span>Free</span>
            </div>
            <hr style={{margin:'12px 0',borderColor:'var(--gray-200)'}}/>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:18,fontWeight:800,marginBottom:20}}>
              <span>Total</span><span style={{color:'var(--primary)'}}>${total.toFixed(2)}</span>
            </div>
            <button className="btn btn-primary btn-lg" style={{width:'100%'}} onClick={()=>navigate('/checkout')}>
              Proceed to Checkout →
            </button>
            <Link to="/products" className="btn btn-secondary btn-sm" style={{width:'100%',textAlign:'center',marginTop:10}}>
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Checkout.jsx ──────────────────────────────────────────────────────────────
export function Checkout() {
  const { items, total, clearCart } = useCart();
  const navigate = useNavigate();
  const [address, setAddress] = React.useState('');
  const [notes,   setNotes]   = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error,   setError]   = React.useState('');
  const api = require('../api/axios').default;

  React.useEffect(() => { if (items.length === 0) navigate('/cart'); }, [items, navigate]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const { data } = await api.post('/orders', { shippingAddress: address, notes });
      navigate(`/orders/${data.orderId}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order.');
    } finally { setLoading(false); }
  };

  return (
    <div className="page">
      <div className="container" style={{paddingTop:32,paddingBottom:60,maxWidth:700,margin:'0 auto'}}>
        <h1 className="page-title">Checkout</h1>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handlePlaceOrder} style={{display:'flex',flexDirection:'column',gap:20}}>
          <div className="card" style={{padding:24}}>
            <h3 style={{marginBottom:16,fontWeight:700}}>Shipping Information</h3>
            <div className="form-group">
              <label className="form-label">Shipping Address *</label>
              <textarea className="form-input" rows={3} required
                placeholder="Enter your full shipping address…"
                value={address} onChange={e=>setAddress(e.target.value)} />
            </div>
            <div className="form-group" style={{marginBottom:0}}>
              <label className="form-label">Order Notes (optional)</label>
              <textarea className="form-input" rows={2}
                placeholder="Any special instructions?"
                value={notes} onChange={e=>setNotes(e.target.value)} />
            </div>
          </div>

          <div className="card" style={{padding:24}}>
            <h3 style={{marginBottom:12,fontWeight:700}}>Order Summary</h3>
            {items.map(i => (
              <div key={i.id} style={{display:'flex',justifyContent:'space-between',marginBottom:8,fontSize:14}}>
                <span>{i.name} × {i.quantity}</span>
                <span style={{fontWeight:600}}>${(parseFloat(i.price)*i.quantity).toFixed(2)}</span>
              </div>
            ))}
            <hr style={{margin:'12px 0',borderColor:'var(--gray-200)'}}/>
            <div style={{display:'flex',justifyContent:'space-between',fontWeight:800,fontSize:18}}>
              <span>Total</span>
              <span style={{color:'var(--primary)'}}>${total.toFixed(2)}</span>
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

// ── OrderHistory.jsx ──────────────────────────────────────────────────────────
export function OrderHistory() {
  const [orders,  setOrders]  = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const api = require('../api/axios').default;

  React.useEffect(() => {
    api.get('/orders/my').then(({data}) => setOrders(data.orders)).finally(() => setLoading(false));
  }, []);

  const statusColors = { PENDING:'badge-warning',CONFIRMED:'badge-primary',SHIPPED:'badge-primary',DELIVERED:'badge-success',CANCELLED:'badge-danger' };

  return (
    <div className="page">
      <div className="container" style={{paddingTop:32,paddingBottom:60}}>
        <h1 className="page-title">My Orders</h1>
        {loading ? <p>Loading orders…</p> : orders.length === 0 ? (
          <div style={{textAlign:'center',paddingTop:60}}>
            <p style={{color:'var(--gray-600)'}}>You haven't placed any orders yet.</p>
            <Link to="/products" className="btn btn-primary" style={{marginTop:16}}>Start Shopping</Link>
          </div>
        ) : (
          <div style={{display:'flex',flexDirection:'column',gap:12}}>
            {orders.map(o => (
              <div key={o.id} className="card" style={{padding:20,display:'flex',alignItems:'center',gap:20,flexWrap:'wrap'}}>
                <div>
                  <div style={{fontSize:12,color:'var(--gray-400)'}}>ORDER</div>
                  <div style={{fontWeight:700,fontSize:15}}>#{o.id}</div>
                </div>
                <div style={{flex:1}}>
                  <div style={{fontSize:12,color:'var(--gray-400)'}}>Date</div>
                  <div>{new Date(o.created_at).toLocaleDateString()}</div>
                </div>
                <div>
                  <div style={{fontSize:12,color:'var(--gray-400)'}}>Total</div>
                  <div style={{fontWeight:700,color:'var(--primary)'}}>${parseFloat(o.total_amount).toFixed(2)}</div>
                </div>
                <span className={`badge ${statusColors[o.status] || 'badge-gray'}`}>{o.status}</span>
                <Link to={`/orders/${o.id}`} className="btn btn-secondary btn-sm">View Details →</Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
