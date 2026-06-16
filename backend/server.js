require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');
const path    = require('path');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Initialise DB connection ───────────────────────────────────────────────────
require('./src/config/db');

// ── Security & utility middleware ──────────────────────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin:  process.env.ALLOWED_ORIGIN || '*',
  methods: ['GET','POST','PUT','DELETE','PATCH','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization','x-auth-token'],
}));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Static files (uploaded images) ────────────────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) =>
  res.json({ status: 'OK', timestamp: new Date().toISOString(), env: process.env.NODE_ENV })
);

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',       require('./src/routes/auth.routes'));
app.use('/api/products',   require('./src/routes/product.routes'));

const { catRouter, cartRouter, orderRouter, adminRouter } = require('./src/routes/other.routes');
app.use('/api/categories', catRouter);
app.use('/api/cart',       cartRouter);
app.use('/api/orders',     orderRouter);
app.use('/api/admin',      adminRouter);

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ message: `Route ${req.method} ${req.path} not found.` }));

// ── Global error handler (must be last) ───────────────────────────────────────
app.use(require('./src/middleware/errorHandler'));

// ── Start server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀  Server running on port ${PORT}  [${process.env.NODE_ENV || 'development'}]`);
});

module.exports = app;
