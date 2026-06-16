const { body, param, validationResult } = require('express-validator');

const checkResult = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });
  next();
};

const rules = {
  register: [
    body('firstName').trim().notEmpty().withMessage('First name is required.'),
    body('lastName').trim().notEmpty().withMessage('Last name is required.'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email required.'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
    checkResult,
  ],
  login: [
    body('email').isEmail().normalizeEmail().withMessage('Valid email required.'),
    body('password').notEmpty().withMessage('Password is required.'),
    checkResult,
  ],
  createProduct: [
    body('name').trim().notEmpty().withMessage('Product name is required.'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number.'),
    body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer.'),
    body('categoryId').isInt({ min: 1 }).withMessage('Valid category ID required.'),
    checkResult,
  ],
  createCategory: [
    body('name').trim().notEmpty().withMessage('Category name is required.'),
    checkResult,
  ],
  placeOrder: [
    body('shippingAddress').trim().notEmpty().withMessage('Shipping address is required.'),
    checkResult,
  ],
  idParam: [
    param('id').isInt({ min: 1 }).withMessage('Invalid ID.'),
    checkResult,
  ],
};

module.exports = rules;
