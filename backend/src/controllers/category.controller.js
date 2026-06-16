// ═══════════════════════════════════════════════════════════════════════════════
// category.controller.js
// ═══════════════════════════════════════════════════════════════════════════════
const pool = require('../config/db');
const slugify = (str) =>
  str.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

exports.getAll = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.*, COUNT(p.id) AS product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
       GROUP BY c.id ORDER BY c.name`
    );
    res.json({ categories: rows });
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const slug = slugify(name);
    const [result] = await pool.query(
      'INSERT INTO categories (name, slug, description) VALUES (?,?,?)',
      [name, slug, description || null]
    );
    const [rows] = await pool.query('SELECT * FROM categories WHERE id=?', [result.insertId]);
    res.status(201).json({ category: rows[0] });
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const slug = slugify(name);
    await pool.query(
      'UPDATE categories SET name=?, slug=?, description=? WHERE id=?',
      [name, slug, description || null, req.params.id]
    );
    const [rows] = await pool.query('SELECT * FROM categories WHERE id=?', [req.params.id]);
    res.json({ category: rows[0] });
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const [[{ cnt }]] = await pool.query(
      'SELECT COUNT(*) as cnt FROM products WHERE category_id=? AND is_active=1',
      [req.params.id]
    );
    if (cnt > 0) {
      return res.status(409).json({ message: `Cannot delete: ${cnt} active products use this category.` });
    }
    await pool.query('DELETE FROM categories WHERE id=?', [req.params.id]);
    res.json({ message: 'Category deleted.' });
  } catch (err) { next(err); }
};

module.exports.category = module.exports;
