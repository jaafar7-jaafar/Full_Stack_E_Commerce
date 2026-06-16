const jwt = require('jsonwebtoken');

/**
 * authenticate — verifies JWT Bearer token.
 * Sets req.user = { id, role } on success.
 */
const authenticate = (req, res, next) => {
  const authHeader = req.headers['authorization'] || req.headers['x-auth-token'];
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : authHeader;

  if (!token) {
    return res.status(401).json({ message: 'Authentication required. No token provided.' });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    const msg = err.name === 'TokenExpiredError'
      ? 'Token expired. Please login again.'
      : 'Invalid token.';
    return res.status(401).json({ message: msg });
  }
};

/**
 * authorize(...roles) — restricts to specific roles.
 * Must be used AFTER authenticate.
 * Usage: router.delete('/products/:id', authenticate, authorize('ADMIN'), controller)
 */
const authorize = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Authentication required.' });
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Access denied. Insufficient permissions.' });
  }
  next();
};

module.exports = { authenticate, authorize };
