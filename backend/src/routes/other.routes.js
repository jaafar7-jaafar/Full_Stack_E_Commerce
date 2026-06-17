// ── category.routes.js ────────────────────────────────────────────────────────
const catRouter = require('express').Router();
const catCtrl   = require('../controllers/category.controller');
const { authenticate, authorize } = require('../middleware/authenticate');
const v = require('../middleware/validate');

catRouter.get   ('/',    catCtrl.getAll);
catRouter.post  ('/',    authenticate, authorize('ADMIN'), v.createCategory, catCtrl.create);
catRouter.put   ('/:id', authenticate, authorize('ADMIN'), v.idParam,        catCtrl.update);
catRouter.delete('/:id', authenticate, authorize('ADMIN'), v.idParam,        catCtrl.remove);

// ── cart.routes.js ────────────────────────────────────────────────────────────
const cartRouter = require('express').Router();
const cartCtrl   = require('../controllers/cart.controller');

cartRouter.get   ('/',              authenticate, cartCtrl.getCart);
cartRouter.post  ('/items',         authenticate, cartCtrl.addItem);
cartRouter.put   ('/items/:itemId', authenticate, cartCtrl.updateItem);
cartRouter.delete('/items/:itemId', authenticate, cartCtrl.removeItem);
cartRouter.delete('/',              authenticate, cartCtrl.clearCart);

// ── order.routes.js ───────────────────────────────────────────────────────────
// IMPORTANT: static routes (/my, /all) MUST be registered BEFORE param routes (/:id)
const orderRouter = require('express').Router();
const orderCtrl   = require('../controllers/order.controller');

orderRouter.post('/',           authenticate, v.placeOrder,           orderCtrl.placeOrder);
orderRouter.get ('/my',         authenticate,                          orderCtrl.getMyOrders);
orderRouter.get ('/all',        authenticate, authorize('ADMIN'),      orderCtrl.getAllOrders);
orderRouter.get ('/:id',        authenticate,                          orderCtrl.getOrderById);
orderRouter.put ('/:id/status', authenticate, authorize('ADMIN'),      orderCtrl.updateStatus);

// ── admin.routes.js ───────────────────────────────────────────────────────────
const adminRouter = require('express').Router();
const adminCtrl   = require('../controllers/admin.controller');

adminRouter.use(authenticate, authorize('ADMIN'));
adminRouter.get('/metrics',           adminCtrl.getMetrics);
adminRouter.get('/users',             adminCtrl.getUsers);
adminRouter.put('/users/:id/toggle',  adminCtrl.toggleUser);

module.exports = { catRouter, cartRouter, orderRouter, adminRouter };
