import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import './ProductCard.css';

const API = process.env.REACT_APP_API_URL?.replace('/api','') || 'http://localhost:5000';

const StockBadge = ({ stock }) => {
  if (stock === 0)   return <span className="badge badge-danger">Out of Stock</span>;
  if (stock < 10)    return <span className="badge badge-warning">Low Stock ({stock})</span>;
  return               <span className="badge badge-success">In Stock</span>;
};

export default function ProductCard({ product }) {
  const { addItem }        = useCart();
  const { isAuthenticated } = useAuth();
  const [adding, setAdding] = useState(false);
  const [added,  setAdded]  = useState(false);

  const imgSrc = product.image_url
    ? `${API}${product.image_url}`
    : `https://placehold.co/300x300/E2E8F0/94A3B8?text=${encodeURIComponent(product.name[0])}`;

  const handleAddToCart = async () => {
    if (!isAuthenticated) { window.location.href = '/login'; return; }
    try {
      setAdding(true);
      await addItem(product.id, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (e) {
      console.error(e);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="product-card card">
      <Link to={`/products/${product.id}`} className="product-card-img-wrap">
        <img src={imgSrc} alt={product.name} className="product-card-img" loading="lazy" />
        {product.category_name && (
          <span className="product-card-cat">{product.category_name}</span>
        )}
      </Link>
      <div className="product-card-body">
        <Link to={`/products/${product.id}`}>
          <h3 className="product-card-name">{product.name}</h3>
        </Link>
        <div className="product-card-footer">
          <div>
            <span className="product-card-price">${parseFloat(product.price).toFixed(2)}</span>
            <StockBadge stock={product.stock} />
          </div>
          <button
            className={`btn btn-primary btn-sm ${added ? 'btn-success' : ''}`}
            onClick={handleAddToCart}
            disabled={product.stock === 0 || adding}
          >
            {adding ? '…' : added ? '✓ Added' : '+ Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}
