import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import './Navbar.css';

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate      = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        {/* Brand */}
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">🛒</span>
          <span className="brand-name">ShopStack</span>
        </Link>

        {/* Desktop nav links */}
        <div className="navbar-links">
          <NavLink to="/products" className={({isActive})=> isActive ? 'nav-link active' : 'nav-link'}>
            Products
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin" className={({isActive})=> isActive ? 'nav-link active' : 'nav-link'}>
              Admin
            </NavLink>
          )}
        </div>

        {/* Right section */}
        <div className="navbar-right">
          <Link to="/cart" className="cart-btn" aria-label="Shopping cart">
            <span>🛒</span>
            {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
          </Link>

          {isAuthenticated ? (
            <div className="user-menu">
              <button className="user-btn">
                <span className="user-avatar">{user?.first_name?.[0]}</span>
                <span>{user?.first_name}</span>
                <span>▾</span>
              </button>
              <div className="user-dropdown">
                <Link to="/profile" className="dropdown-item">My Profile</Link>
                <Link to="/orders"  className="dropdown-item">My Orders</Link>
                {isAdmin && <Link to="/admin" className="dropdown-item">Admin Panel</Link>}
                <hr className="dropdown-divider" />
                <button onClick={handleLogout} className="dropdown-item danger">Logout</button>
              </div>
            </div>
          ) : (
            <div className="auth-links">
              <Link to="/login"    className="btn btn-secondary btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
            <span /><span /><span />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="mobile-menu">
          <Link to="/products" className="mobile-link" onClick={() => setMenuOpen(false)}>Products</Link>
          <Link to="/cart"     className="mobile-link" onClick={() => setMenuOpen(false)}>Cart ({itemCount})</Link>
          {isAuthenticated ? (
            <>
              <Link to="/profile" className="mobile-link" onClick={() => setMenuOpen(false)}>Profile</Link>
              <Link to="/orders"  className="mobile-link" onClick={() => setMenuOpen(false)}>Orders</Link>
              {isAdmin && <Link to="/admin" className="mobile-link" onClick={() => setMenuOpen(false)}>Admin</Link>}
              <button onClick={handleLogout} className="mobile-link danger">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login"    className="mobile-link" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/register" className="mobile-link" onClick={() => setMenuOpen(false)}>Sign Up</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
