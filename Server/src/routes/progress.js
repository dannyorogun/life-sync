/**
 * /api/progress
 *
 * All routes require a valid JWT (authenticate middleware).
 * Every query is automatically scoped to req.user.id — users only see their own data.
 *
 *  POST   /api/progress               → log or update a habit entry
 *  GET    /api/progress/today         → today's logs
 *  GET    /api/progress/stats         → per-category summary (today or ?date=)
 *  GET    /api/progress/date/:date    → logs for a specific date
 *  GET    /api/progress/range         → logs for a date range (?startDate=&endDate=)
 *  DELETE /api/progress/:id           → delete one log entry
 *
 * Named static routes (/today, /stats, /range) must come BEFORE the /:id wildcard.
 */

const express = require('express');
const { body } = require('express-validator');
const { authenticate } = require('../middleware/auth');
const {
  logProgress,
  getToday,
  getStats,
  getProgressByDate,
  getProgressByRange,
  deleteProgress,
} = require('../controllers/progressController');

const router = express.Router();

router.use(authenticate);

// ── POST /api/progress ────────────────────────────────────────────────────────
const progressBodyValidation = [
  body('habitId')
    .isUUID()
    .withMessage('habitId must be a valid UUID'),

  body('date')
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('date must be in YYYY-MM-DD format')
    .isISO8601()
    .withMessage('date must be a valid calendar date'),

  body('completed')
    .isBoolean()
    .withMessage('completed must be true or false'),

  body('duration')
    .optional({ nullable: true })
    .isInt({ min: 0 })
    .withMessage('duration must be a non-negative integer (minutes)'),

  body('quantity')
    .optional({ nullable: true })
    .isFloat({ min: 0 })
    .withMessage('quantity must be a non-negative number'),

  body('notes')
    .optional({ nullable: true })
    .isString()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('notes must be a string under 2000 characters'),
];

router.post('/', progressBodyValidation, logProgress);

// ── Static GET routes (must precede /:id) ────────────────────────────────────
router.get('/today', getToday);
router.get('/stats', getStats);
router.get('/range', getProgressByRange);
router.get('/date/:date', getProgressByDate);

// ── Dynamic routes ────────────────────────────────────────────────────────────
router.delete('/:id', deleteProgress);

module.exports = router;
