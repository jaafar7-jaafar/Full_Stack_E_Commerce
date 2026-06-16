const pool = require('../config/db');
const VALID_STATUSES = ['PENDING','CONFIRMED','SHIPPED','DELIVERED','CANCELLED'];

/** POST /api/orders  — atomic checkout */
exports.placeOrder = async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const userId  = req.user.id;
    const { shippingAddress, notes } = req.body;

    // 1. Get cart items
    const [cartItems] = await conn.query(
      `SELECT ci.product_id, ci.quantity, p.price, p.stock, p.name
       FROM cart_items ci
       JOIN carts c ON ci.cart_id = c.id
       JOIN products p ON ci.product_id = p.id
       WHERE c.user_id = ?`,
      [userId]
    );
    if (!cartItems.length) throw { status: 400, message: 'Cart is empty.' };

    // 2. Validate stock
    for (const item of cartItems) {
      if (item.stock < item.quantity) {
        throw { status: 400, message: `Not enough stock for "${item.name}". Available: ${item.stock}` };
      }
    }

    // 3. Calculate total
    const total = cartItems.reduce((s, i) => s + parseFloat(i.price) * i.quantity, 0);

    // 4. Create order
    const [orderRes] = await conn.query(
      `INSERT INTO orders (user_id, total_amount, shipping_address, notes) VALUES (?,?,?,?)`,
      [userId, total.toFixed(2), shippingAddress, notes || null]
    );
    const orderId = orderRes.insertId;

    // 5. Insert order items + decrement stock
    for (const item of cartItems) {
      await conn.query(
        `INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price)
         VALUES (?,?,?,?,?)`,
        [orderId, item.product_id, item.name, item.quantity, item.price]
      );
      await conn.query(
        'UPDATE products SET stock = stock - ? WHERE id = ?',
        [item.quantity, item.product_id]
      );
    }

    // 6. Clear cart
    await conn.query(
      `DELETE FROM cart_items WHERE cart_id = (SELECT id FROM carts WHERE user_id = ?)`,
      [userId]
    );

    await conn.commit();
    res.status(201).json({ message: 'Order placed successfully.', orderId });
  } catch (err) {
    await conn.rollback();
    next(err.status ? err : err);
  } finally {
    conn.release();
  }
};

/** GET /api/orders/my */
exports.getMyOrders = async (req, res, next) => {
  try {
    const [orders] = await pool.query(
      `SELECT id, total_amount, status, shipping_address, created_at
       FROM orders WHERE user_id = ? ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json({ orders });
  } catch (err) { next(err); }
};

/** GET /api/orders/:id */
exports.getOrderById = async (req, res, next) => {
  try {
    const [[order]] = await pool.query('SELECT * FROM orders WHERE id=?', [req.params.id]);
    if (!order) return res.status(404).json({ message: 'Order not found.' });

    // Only owner or admin can view
    if (order.user_id !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Access denied.' });
    }

    const [items] = await pool.query(
      `SELECT oi.*, p.image_url, p.slug
       FROM order_items oi
       LEFT JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?`,
      [req.params.id]
    );
    res.json({ order: { ...order, items } });
  } catch (err) { next(err); }
};

/** GET /api/orders  (admin) */
exports.getAllOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const where = [];
    const vals  = [];
    if (status) { where.push('o.status = ?'); vals.push(status); }
    const wc = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) as total FROM orders o ${wc}`, vals
    );
    const [orders] = await pool.query(
      `SELECT o.*, u.first_name, u.last_name, u.email
       FROM orders o JOIN users u ON o.user_id = u.id
       ${wc} ORDER BY o.created_at DESC LIMIT ? OFFSET ?`,
      [...vals, parseInt(limit), offset]
    );
    res.json({ orders, pagination: { total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) } });
  } catch (err) { next(err); }
};

/** PUT /api/orders/:id/status  (admin) */
exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}` });
    }
    await pool.query('UPDATE orders SET status=? WHERE id=?', [status, req.params.id]);
    res.json({ message: 'Order status updated.', status });
  } catch (err) { next(err); }
};
