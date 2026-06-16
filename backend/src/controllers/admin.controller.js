const pool = require('../config/db');

/** GET /api/admin/metrics */
exports.getMetrics = async (req, res, next) => {
  try {
    const [
      [[users]],
      [[orders]],
      [[revenue]],
      [[products]],
      [recentOrders],
      [lowStock],
    ] = await Promise.all([
      pool.query('SELECT COUNT(*) as count FROM users WHERE role="CUSTOMER"'),
      pool.query('SELECT COUNT(*) as count FROM orders'),
      pool.query('SELECT COALESCE(SUM(total_amount),0) as total FROM orders WHERE status NOT IN ("CANCELLED","PENDING")'),
      pool.query('SELECT COUNT(*) as count FROM products WHERE is_active=1'),
      pool.query(`SELECT o.id, o.total_amount, o.status, o.created_at, u.first_name, u.last_name
                  FROM orders o JOIN users u ON o.user_id=u.id ORDER BY o.created_at DESC LIMIT 5`),
      pool.query('SELECT id, name, stock FROM products WHERE is_active=1 AND stock < 10 ORDER BY stock ASC LIMIT 10'),
    ]);

    res.json({
      totalUsers:    users.count,
      totalOrders:   orders.count,
      totalRevenue:  parseFloat(revenue.total).toFixed(2),
      totalProducts: products.count,
      recentOrders,
      lowStockProducts: lowStock,
    });
  } catch (err) { next(err); }
};

/** GET /api/admin/users */
exports.getUsers = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, first_name, last_name, email, role, is_active, created_at FROM users ORDER BY created_at DESC'
    );
    res.json({ users: rows });
  } catch (err) { next(err); }
};

/** PUT /api/admin/users/:id/toggle */
exports.toggleUser = async (req, res, next) => {
  try {
    if (parseInt(req.params.id) === req.user.id) {
      return res.status(400).json({ message: 'You cannot deactivate your own account.' });
    }
    await pool.query('UPDATE users SET is_active = NOT is_active WHERE id=?', [req.params.id]);
    const [[user]] = await pool.query('SELECT id, is_active FROM users WHERE id=?', [req.params.id]);
    res.json({ message: 'User status toggled.', is_active: user.is_active });
  } catch (err) { next(err); }
};
