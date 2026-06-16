const pool = require('../config/db');

/** Get or create a cart for the current user */
const getOrCreateCart = async (userId) => {
  let [rows] = await pool.query('SELECT id FROM carts WHERE user_id=?', [userId]);
  if (!rows.length) {
    const [result] = await pool.query('INSERT INTO carts (user_id) VALUES (?)', [userId]);
    rows = [{ id: result.insertId }];
  }
  return rows[0].id;
};

/** GET /api/cart */
exports.getCart = async (req, res, next) => {
  try {
    const cartId = await getOrCreateCart(req.user.id);

    const [items] = await pool.query(
      `SELECT ci.id, ci.quantity, ci.added_at,
              p.id AS product_id, p.name, p.price, p.image_url, p.stock
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.cart_id = ?`,
      [cartId]
    );

    const total = items.reduce((sum, i) => sum + parseFloat(i.price) * i.quantity, 0);
    res.json({ cartId, items, total: parseFloat(total.toFixed(2)) });
  } catch (err) { next(err); }
};

/** POST /api/cart/items  — add or increment */
exports.addItem = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const cartId = await getOrCreateCart(req.user.id);

    // Stock check
    const [[product]] = await pool.query('SELECT stock FROM products WHERE id=? AND is_active=1', [productId]);
    if (!product) return res.status(404).json({ message: 'Product not found.' });

    // Upsert: if same product already in cart, increment
    await pool.query(
      `INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?,?,?)
       ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
      [cartId, productId, quantity]
    );

    // Re-fetch and return full cart
    const [items] = await pool.query(
      `SELECT ci.id, ci.quantity, p.id AS product_id, p.name, p.price, p.image_url
       FROM cart_items ci JOIN products p ON ci.product_id = p.id WHERE ci.cart_id=?`,
      [cartId]
    );
    const total = items.reduce((s, i) => s + parseFloat(i.price) * i.quantity, 0);
    res.json({ items, total: parseFloat(total.toFixed(2)) });
  } catch (err) { next(err); }
};

/** PUT /api/cart/items/:itemId */
exports.updateItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const cartId = await getOrCreateCart(req.user.id);

    if (parseInt(quantity) <= 0) {
      await pool.query('DELETE FROM cart_items WHERE id=? AND cart_id=?', [req.params.itemId, cartId]);
    } else {
      await pool.query(
        'UPDATE cart_items SET quantity=? WHERE id=? AND cart_id=?',
        [quantity, req.params.itemId, cartId]
      );
    }
    res.json({ message: 'Cart updated.' });
  } catch (err) { next(err); }
};

/** DELETE /api/cart/items/:itemId */
exports.removeItem = async (req, res, next) => {
  try {
    const cartId = await getOrCreateCart(req.user.id);
    await pool.query('DELETE FROM cart_items WHERE id=? AND cart_id=?', [req.params.itemId, cartId]);
    res.json({ message: 'Item removed.' });
  } catch (err) { next(err); }
};

/** DELETE /api/cart */
exports.clearCart = async (req, res, next) => {
  try {
    const cartId = await getOrCreateCart(req.user.id);
    await pool.query('DELETE FROM cart_items WHERE cart_id=?', [cartId]);
    res.json({ message: 'Cart cleared.' });
  } catch (err) { next(err); }
};
