const pool = require('../config/db');
const slugify = (str) =>
  str.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ── GET /api/products ──────────────────────────────────────────────────────────
exports.getAll = async (req, res, next) => {
  try {
    const {
      page = 1, limit = 12,
      search, category_id, min_price, max_price,
      sort_by = 'created_at', sort_order = 'DESC',
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where  = ['p.is_active = 1'];
    const vals   = [];

    if (search)      { where.push('(p.name LIKE ? OR p.description LIKE ?)'); vals.push(`%${search}%`, `%${search}%`); }
    if (category_id) { where.push('p.category_id = ?'); vals.push(category_id); }
    if (min_price)   { where.push('p.price >= ?');      vals.push(min_price); }
    if (max_price)   { where.push('p.price <= ?');      vals.push(max_price); }

    const allowedSort  = ['price', 'name', 'created_at', 'stock'];
    const allowedOrder = ['ASC', 'DESC'];
    const safeSort  = allowedSort.includes(sort_by)              ? sort_by         : 'created_at';
    const safeOrder = allowedOrder.includes(sort_order.toUpperCase()) ? sort_order.toUpperCase() : 'DESC';

    const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const baseSQL = `
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ${whereClause}`;

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) as total ${baseSQL}`, vals
    );

    const [rows] = await pool.query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       ${baseSQL}
       ORDER BY p.${safeSort} ${safeOrder}
       LIMIT ? OFFSET ?`,
      [...vals, parseInt(limit), offset]
    );

    return res.json({
      products: rows,
      pagination: {
        total, page: parseInt(page), limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (err) { next(err); }
};

// ── GET /api/products/:id ──────────────────────────────────────────────────────
exports.getOne = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = ? AND p.is_active = 1`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'Product not found.' });
    return res.json({ product: rows[0] });
  } catch (err) { next(err); }
};

// ── POST /api/products  (admin) ────────────────────────────────────────────────
exports.create = async (req, res, next) => {
  try {
    const { name, description, price, stock, categoryId } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const slug     = slugify(name);

    const [result] = await pool.query(
      `INSERT INTO products (name, slug, description, price, stock, image_url, category_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, slug, description || null, price, stock, imageUrl, categoryId]
    );

    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [result.insertId]);
    return res.status(201).json({ product: rows[0] });
  } catch (err) { next(err); }
};

// ── PUT /api/products/:id  (admin) ────────────────────────────────────────────
exports.update = async (req, res, next) => {
  try {
    const { name, description, price, stock, categoryId, isActive } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;

    const fields = [];
    const vals   = [];

    if (name !== undefined)        { fields.push('name=?, slug=?');       vals.push(name, slugify(name)); }
    if (description !== undefined) { fields.push('description=?');        vals.push(description); }
    if (price !== undefined)       { fields.push('price=?');              vals.push(price); }
    if (stock !== undefined)       { fields.push('stock=?');              vals.push(stock); }
    if (categoryId !== undefined)  { fields.push('category_id=?');        vals.push(categoryId); }
    if (isActive !== undefined)    { fields.push('is_active=?');          vals.push(isActive); }
    if (imageUrl !== undefined)    { fields.push('image_url=?');          vals.push(imageUrl); }

    if (!fields.length) return res.status(400).json({ message: 'No fields to update.' });

    vals.push(req.params.id);
    await pool.query(`UPDATE products SET ${fields.join(', ')} WHERE id=?`, vals);

    const [rows] = await pool.query('SELECT * FROM products WHERE id=?', [req.params.id]);
    return res.json({ product: rows[0] });
  } catch (err) { next(err); }
};

// ── DELETE /api/products/:id  (admin, soft-delete) ────────────────────────────
exports.remove = async (req, res, next) => {
  try {
    await pool.query('UPDATE products SET is_active=0 WHERE id=?', [req.params.id]);
    return res.json({ message: 'Product deactivated successfully.' });
  } catch (err) { next(err); }
};

// ── GET /api/products/admin/all  (admin) ──────────────────────────────────────
exports.getAllAdmin = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       ORDER BY p.created_at DESC`
    );
    return res.json({ products: rows });
  } catch (err) { next(err); }
};
