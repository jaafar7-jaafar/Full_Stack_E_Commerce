import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import ProductCard from '../components/common/ProductCard';
import './Products.css';

const SORT_OPTIONS = [
  { value: 'created_at|DESC', label: 'Newest First' },
  { value: 'price|ASC',       label: 'Price: Low to High' },
  { value: 'price|DESC',      label: 'Price: High to Low' },
  { value: 'name|ASC',        label: 'Name: A–Z' },
];

function SkeletonCard() {
  return (
    <div className="card skeleton-card">
      <div className="skeleton" style={{ height: 200 }} />
      <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="skeleton" style={{ height: 16, width: '80%' }} />
        <div className="skeleton" style={{ height: 14, width: '50%' }} />
        <div className="skeleton" style={{ height: 32 }} />
      </div>
    </div>
  );
}

export default function Products() {
  const [products,   setProducts]   = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({
    search: '', category_id: '', min_price: '', max_price: '',
    sort: 'created_at|DESC', page: 1,
  });
  const [searchInput, setSearchInput] = useState('');

  // Debounce search input → update filter after 450ms
  useEffect(() => {
    const t = setTimeout(
      () => setFilters(f => ({ ...f, search: searchInput, page: 1 })),
      450
    );
    return () => clearTimeout(t);
  }, [searchInput]);

  // Fetch categories once on mount
  useEffect(() => {
    api.get('/categories')
      .then(({ data }) => setCategories(data.categories))
      .catch(() => {});
  }, []);

  // Fetch products whenever filters change
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      // FIX: use '|' as delimiter so 'created_at|DESC' splits correctly
      const [sort_by, sort_order] = filters.sort.split('|');

      const params = new URLSearchParams({ page: filters.page, limit: 12, sort_by, sort_order });
      if (filters.search)      params.set('search',      filters.search);
      if (filters.category_id) params.set('category_id', filters.category_id);
      if (filters.min_price)   params.set('min_price',   filters.min_price);
      if (filters.max_price)   params.set('max_price',   filters.max_price);

      const { data } = await api.get(`/products?${params}`);
      setProducts(data.products);
      setPagination(data.pagination);
    } catch (e) {
      console.error('Failed to fetch products:', e);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const set = (key, val) => setFilters(f => ({ ...f, [key]: val, page: 1 }));

  const clearFilters = () => {
    setFilters({ search: '', category_id: '', min_price: '', max_price: '', sort: 'created_at|DESC', page: 1 });
    setSearchInput('');
  };

  return (
    <div className="page">
      <div className="container" style={{ paddingTop: 32, paddingBottom: 60 }}>

        <h1 className="page-title">
          All Products
          <span className="page-count">({pagination.total})</span>
        </h1>

        {/* Filters Bar */}
        <div className="filters-bar card">
          <input
            className="form-input filter-search"
            placeholder="Search products…"
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
          />

          <select
            className="form-input filter-select"
            value={filters.category_id}
            onChange={e => set('category_id', e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.product_count})
              </option>
            ))}
          </select>

          <div className="filter-price">
            <input
              className="form-input" placeholder="Min $" type="number" min="0"
              value={filters.min_price}
              onChange={e => set('min_price', e.target.value)}
            />
            <span>–</span>
            <input
              className="form-input" placeholder="Max $" type="number" min="0"
              value={filters.max_price}
              onChange={e => set('max_price', e.target.value)}
            />
          </div>

          <select
            className="form-input filter-select"
            value={filters.sort}
            onChange={e => set('sort', e.target.value)}
          >
            {SORT_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>

          <button className="btn btn-secondary btn-sm" onClick={clearFilters}>
            Clear
          </button>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="products-grid">
            {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <p>😔 No products found matching your filters.</p>
            <button className="btn btn-primary" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="products-grid">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="pagination">
            <button
              className="btn btn-secondary btn-sm"
              disabled={filters.page <= 1}
              onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}
            >
              ← Prev
            </button>

            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
              .filter(p => Math.abs(p - filters.page) < 3)
              .map(p => (
                <button
                  key={p}
                  className={`btn btn-sm ${p === filters.page ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setFilters(f => ({ ...f, page: p }))}
                >
                  {p}
                </button>
              ))}

            <button
              className="btn btn-secondary btn-sm"
              disabled={filters.page >= pagination.totalPages}
              onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))}
            >
              Next →
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
