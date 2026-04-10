const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const { User } = require('../models');

// ─── Helpers ──────────────────────────────────────────────────────────────────

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const sendAuthResponse = (res, status, user) => {
  const token = signToken(user.id);
  res.status(status).json({
    success: true,
    token,
    user,
  });
};

// ─── Controllers ──────────────────────────────────────────────────────────────

/**
 * POST /api/auth/register
 * Body: { username, name, email, password }
 */
const register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const { username, name, email, password } = req.body;

    // Check for duplicate email or username
    const existing = await User.findOne({
      where: { [Op.or]: [{ email }, { username }] },
    });

    if (existing) {
      const field = existing.email === email ? 'Email' : 'Username';
      return res.status(409).json({ success: false, message: `${field} already taken` });
    }

    const user = await User.create({ username, name, email, password });
    sendAuthResponse(res, 201, user);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 * Body: { login, password }  — login accepts email OR username
 */
const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const { login: loginField, password } = req.body;

    // Accept email or username
    const isEmail = loginField.includes('@');
    const user = await User.findOne({
      where: isEmail ? { email: loginField } : { username: loginField },
    });

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    sendAuthResponse(res, 200, user);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me  (protected)
 */
const getMe = (req, res) => {
  res.json({ success: true, user: req.user });
};

/**
 * PATCH /api/auth/me  (protected)
 * Body: { name }
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (name) await req.user.update({ name });
    res.json({ success: true, user: req.user });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe, updateProfile };
