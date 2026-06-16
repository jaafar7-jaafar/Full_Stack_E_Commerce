const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const pool    = require('../config/db');

// ── Helpers ────────────────────────────────────────────────────────────────────

const signToken = (user) =>
  jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );

const safe = (user) => {
  const { password, ...rest } = user;
  return rest;
};

// ── Controllers ────────────────────────────────────────────────────────────────

/**
 * POST /api/auth/register
 * Body: { firstName, lastName, email, password }
 */
exports.register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    const [existing] = await pool.query(
      'SELECT id FROM users WHERE email = ?', [email]
    );
    if (existing.length) {
      return res.status(409).json({ message: 'Email is already registered.' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      `INSERT INTO users (first_name, last_name, email, password)
       VALUES (?, ?, ?, ?)`,
      [firstName, lastName, email, hashed]
    );

    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [result.insertId]);
    const token  = signToken(rows[0]);

    return res.status(201).json({ token, user: safe(rows[0]) });
  } catch (err) { next(err); }
};

/**
 * POST /api/auth/login
 * Body: { email, password }
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    const user   = rows[0];

    // Generic error — never reveal which field was wrong
    const invalid = () => res.status(401).json({ message: 'Invalid email or password.' });

    if (!user || !user.is_active) return invalid();

    const match = await bcrypt.compare(password, user.password);
    if (!match) return invalid();

    const token = signToken(user);
    return res.json({ token, user: safe(user) });
  } catch (err) { next(err); }
};

/**
 * GET /api/auth/me  (protected)
 */
exports.getMe = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, first_name, last_name, email, role, is_active, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'User not found.' });
    return res.json({ user: rows[0] });
  } catch (err) { next(err); }
};

/**
 * PUT /api/auth/profile  (protected)
 * Body: { firstName, lastName, email }
 */
exports.updateProfile = async (req, res, next) => {
  try {
    const { firstName, lastName, email } = req.body;
    await pool.query(
      'UPDATE users SET first_name=?, last_name=?, email=? WHERE id=?',
      [firstName, lastName, email, req.user.id]
    );
    const [rows] = await pool.query(
      'SELECT id, first_name, last_name, email, role, created_at FROM users WHERE id=?',
      [req.user.id]
    );
    return res.json({ user: rows[0] });
  } catch (err) { next(err); }
};

/**
 * PUT /api/auth/change-password  (protected)
 * Body: { currentPassword, newPassword }
 */
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const [rows] = await pool.query('SELECT password FROM users WHERE id=?', [req.user.id]);
    const valid  = await bcrypt.compare(currentPassword, rows[0].password);
    if (!valid) return res.status(400).json({ message: 'Current password is incorrect.' });

    const hashed = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password=? WHERE id=?', [hashed, req.user.id]);

    return res.json({ message: 'Password changed successfully.' });
  } catch (err) { next(err); }
};
