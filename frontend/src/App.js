import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Contexts
import { AuthProvider }  from './context/AuthContext';
import { CartProvider }  from './context/CartContext';

// Layout
import Navbar from './components/layout/Navbar';

// Route guards
import { PrivateRoute, AdminRoute } from './components/common/RouteGuards';

// Public pages
import { Home, ProductDetail, Profile, OrderDetail, NotFound } from './pages/OtherPages';
import { Login, Register }         from './pages/Auth';
import Products                    from './pages/Products';
import { Cart, Checkout, OrderHistory } from './pages/ShoppingPages';

// Admin pages
import {
  AdminLayout, AdminDashboard, AdminProducts,
  AdminCategories, AdminOrders, AdminUsers,
} from './pages/admin/AdminPages';

// Global styles
import './styles/global.css';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Navbar />

          <Routes>
            {/* ── Public ─────────────────────────────────────── */}
            <Route path="/"              element={<Home />} />
            <Route path="/products"      element={<Products />} />
            <Route path="/products/:id"  element={<ProductDetail />} />
            <Route path="/login"         element={<Login />} />
            <Route path="/register"      element={<Register />} />

            {/* ── Protected (any logged-in user) ─────────────── */}
            <Route element={<PrivateRoute />}>
              <Route path="/cart"          element={<Cart />} />
              <Route path="/checkout"      element={<Checkout />} />
              <Route path="/orders"        element={<OrderHistory />} />
              <Route path="/orders/:id"    element={<OrderDetail />} />
              <Route path="/profile"       element={<Profile />} />
            </Route>

            {/* ── Admin only ──────────────────────────────────── */}
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index              element={<AdminDashboard />} />
                <Route path="products"   element={<AdminProducts />} />
                <Route path="categories" element={<AdminCategories />} />
                <Route path="orders"     element={<AdminOrders />} />
                <Route path="users"      element={<AdminUsers />} />
              </Route>
            </Route>

            {/* ── 404 ─────────────────────────────────────────── */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
