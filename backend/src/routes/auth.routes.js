// ── auth.routes.js ──────────────────────────────────────────────────────────
const router = require('express').Router();
const ctrl   = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/authenticate');
const v = require('../middleware/validate');

router.post('/register',        v.register,       ctrl.register);
router.post('/login',           v.login,          ctrl.login);
router.get ('/me',              authenticate,     ctrl.getMe);
router.put ('/profile',         authenticate,     ctrl.updateProfile);
router.put ('/change-password', authenticate,     ctrl.changePassword);

module.exports = router;
