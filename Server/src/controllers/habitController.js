/**
 * habitController.js
 *
 * GET    /api/habits                        → all habits grouped by category
 * GET    /api/habits/:id                    → single habit by id
 * GET    /api/habits/category/:categoryId   → habits for one category
 * POST   /api/habits                        → create a custom habit (user-owned)
 * DELETE /api/habits/:id                    → delete own custom habit
 */

const { Habit, Category, sequelize } = require('../models');

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/habits
// ─────────────────────────────────────────────────────────────────────────────

const getAllHabitsGrouped = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const categories = await Category.findAll({
      attributes: ['id', 'name', 'description', 'icon', 'color', 'gradientFrom', 'gradientTo'],
      include: [
        {
          model: Habit,
          as: 'habits',
          attributes: ['id', 'name', 'description', 'icon', 'unit', 'defaultDuration', 'order', 'userId'],
          where: sequelize.literal(
            `("habits"."userId" IS NULL OR "habits"."userId" = ${sequelize.escape(userId)})`
          ),
          required: false,
          order: [['order', 'ASC']],
        },
      ],
      order: [['name', 'ASC']],
    });

    res.json({ success: true, categories });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/habits/:id
// ─────────────────────────────────────────────────────────────────────────────

const getHabitById = async (req, res, next) => {
  try {
    const habit = await Habit.findByPk(req.params.id, {
      attributes: ['id', 'name', 'description', 'icon', 'unit', 'defaultDuration', 'order', 'userId'],
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'icon', 'color'],
        },
      ],
    });

    if (!habit) {
      return res.status(404).json({ success: false, message: 'Habit not found' });
    }

    return res.json({ success: true, habit });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/habits/category/:categoryId
// ─────────────────────────────────────────────────────────────────────────────

const getHabitsByCategory = async (req, res, next) => {
  try {
    const { categoryId } = req.params;
    const userId = req.user.id;

    const category = await Category.findByPk(categoryId, {
      attributes: ['id', 'name', 'icon', 'color', 'gradientFrom', 'gradientTo'],
    });

    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const habits = await Habit.findAll({
      where: sequelize.literal(
        `"categoryId" = ${sequelize.escape(categoryId)} AND ("userId" IS NULL OR "userId" = ${sequelize.escape(userId)})`
      ),
      attributes: ['id', 'name', 'description', 'icon', 'unit', 'defaultDuration', 'order', 'userId'],
      order: [['order', 'ASC']],
    });

    return res.json({ success: true, category, habits });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/habits
// Body: { name, categoryId, icon?, unit?, defaultDuration? }
// ─────────────────────────────────────────────────────────────────────────────

const createCustomHabit = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { name, categoryId, icon, unit, defaultDuration } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Habit name is required.' });
    }
    if (!categoryId) {
      return res.status(400).json({ success: false, message: 'categoryId is required.' });
    }

    const category = await Category.findByPk(categoryId);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }

    // Place custom habits after existing ones
    const maxOrder = await Habit.max('order', { where: { categoryId } });
    const order = (maxOrder ?? 0) + 1;

    const habit = await Habit.create({
      name:            name.trim(),
      categoryId,
      userId,
      icon:            icon?.trim()    || '⭐',
      unit:            unit?.trim()    || 'minutes',
      defaultDuration: defaultDuration ?? 30,
      order,
    });

    return res.status(201).json({ success: true, habit });
  } catch (error) {
    // Unique constraint: user already has this habit name in this category
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ success: false, message: 'You already have a habit with that name in this category.' });
    }
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/habits/:id
// Only the owner of a custom habit can delete it (global habits are protected).
// ─────────────────────────────────────────────────────────────────────────────

const deleteCustomHabit = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const habit = await Habit.findOne({
      where: { id: req.params.id, userId },
    });

    if (!habit) {
      return res.status(404).json({ success: false, message: 'Custom habit not found.' });
    }

    await habit.destroy(); // progress logs CASCADE-delete

    return res.json({ success: true, message: 'Habit deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllHabitsGrouped,
  getHabitById,
  getHabitsByCategory,
  createCustomHabit,
  deleteCustomHabit,
};
