const router  = require('express').Router();
const ctrl    = require('../controllers/product.controller');
const { authenticate, authorize } = require('../middleware/authenticate');
const v       = require('../middleware/validate');
const multer  = require('multer');
const path    = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../../uploads')),
  filename:    (req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s/g,'_')}`),
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// Public
router.get('/',           ctrl.getAll);
router.get('/admin/all',  authenticate, authorize('ADMIN'), ctrl.getAllAdmin);
router.get('/:id',        v.idParam, ctrl.getOne);

// Admin only
router.post  ('/',       authenticate, authorize('ADMIN'), upload.single('image'), v.createProduct, ctrl.create);
router.put   ('/:id',    authenticate, authorize('ADMIN'), v.idParam, upload.single('image'), ctrl.update);
router.delete('/:id',    authenticate, authorize('ADMIN'), v.idParam, ctrl.remove);

module.exports = router;
