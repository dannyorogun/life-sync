/**
 * /api/habits
 *
 * All routes require a valid JWT (authenticate middleware).
 *
 * GET    /                        → all habits (global + user's custom) grouped by category
 * GET    /category/:categoryId    → habits for a single category
 * GET    /:id                     → single habit by id
 * POST   /                        → create a custom habit
 * DELETE /:id                     → delete own custom habit
 *
 * Note: /category/:categoryId must be declared BEFORE /:id to avoid Express
 * matching the literal string "category" as a habit id.
 */

const express = require('express');
const { authenticate } = require('../middleware/auth');
const {
  getAllHabitsGrouped,
  getHabitsByCategory,
  getHabitById,
  createCustomHabit,
  deleteCustomHabit,
} = require('../controllers/habitController');

const router = express.Router();

router.use(authenticate);

router.get('/',                        getAllHabitsGrouped);
router.get('/category/:categoryId',    getHabitsByCategory);
router.get('/:id',                     getHabitById);
router.post('/',                       createCustomHabit);
router.delete('/:id',                  deleteCustomHabit);

module.exports = router;
