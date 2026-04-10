const express = require('express');
const { body } = require('express-validator');
const { register, login, getMe, updateProfile } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/register
router.post(
  '/register',
  [
    body('username')
      .trim()
      .isLength({ min: 3, max: 50 })
      .withMessage('Username must be 3–50 characters')
      .matches(/^[a-zA-Z0-9_]+$/)
      .withMessage('Username may only contain letters, numbers, and underscores'),
    body('name')
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Name must be 2–100 characters'),
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Valid email required'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
  ],
  register
);

// POST /api/auth/login  — accepts email OR username in the "login" field
router.post(
  '/login',
  [
    body('login').notEmpty().withMessage('Email or username required'),
    body('password').notEmpty().withMessage('Password required'),
  ],
  login
);

// GET  /api/auth/me  — protected: returns current user
router.get('/me', authenticate, getMe);

// PATCH /api/auth/me — protected: update display name
router.patch('/me', authenticate, updateProfile);

// GET /api/auth/protected — demo protected route
router.get('/protected', authenticate, (req, res) => {
  res.json({
    success: true,
    message: `Hello, ${req.user.username}! This route is protected.`,
    user: req.user,
  });
});

module.exports = router;
