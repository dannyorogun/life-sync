/**
 * progressController.js
 *
 * POST /api/progress         → log (or update) progress for a habit on a date
 * GET  /api/progress/today   → today's logs for the authenticated user
 * GET  /api/progress/stats   → per-category summary (today or a given date)
 * GET  /api/progress/date/:date → logs for any specific date
 * GET  /api/progress/range   → logs for a date range
 * DELETE /api/progress/:id   → delete a specific log entry
 */

const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const { ProgressLog, Habit, Category, sequelize } = require('../models');

// ── Shared helper ─────────────────────────────────────────────────────────────

/** Today's date as YYYY-MM-DD in UTC */
const today = () => new Date().toISOString().split('T')[0];

/** Standard Habit include with its parent Category */
const habitInclude = {
  model: Habit,
  as: 'habit',
  attributes: ['id', 'name', 'icon', 'unit', 'defaultDuration', 'categoryId'],
  include: [
    {
      model: Category,
      as: 'category',
      attributes: ['id', 'name', 'icon', 'color', 'gradientFrom', 'gradientTo'],
    },
  ],
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/progress
//
// Body: { habitId, date, completed, duration?, quantity?, notes? }
//
// Creates or updates the log for (userId, habitId, date).
// The unique constraint on those three columns makes this a safe upsert.
// ─────────────────────────────────────────────────────────────────────────────
const logProgress = async (req, res, next) => {
  try {
    // 1. Validate inputs (rules defined in the route file)
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const userId = req.user.id;
    const { habitId, date, completed, duration, quantity, notes } = req.body;

    // 2. Confirm the habit exists — prevents logging against a phantom habitId
    const habit = await Habit.findByPk(habitId);
    if (!habit) {
      return res.status(404).json({ success: false, message: 'Habit not found' });
    }

    // 3. Upsert: create if new, update if the (user, habit, date) row exists
    const [log, created] = await ProgressLog.findOrCreate({
      where: { userId, habitId, date },
      defaults: {
        completed: completed ?? false,
        duration:  duration  ?? null,
        quantity:  quantity  ?? null,
        notes:     notes     ?? null,
      },
    });

    if (!created) {
      await log.update({
        completed: completed ?? log.completed,
        duration:  duration  !== undefined ? duration  : log.duration,
        quantity:  quantity  !== undefined ? quantity  : log.quantity,
        notes:     notes     !== undefined ? notes     : log.notes,
      });
    }

    // 4. Re-fetch with full associations for the response
    const result = await ProgressLog.findByPk(log.id, {
      include: [habitInclude],
    });

    res.status(created ? 201 : 200).json({
      success: true,
      action: created ? 'created' : 'updated',
      log: result,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/progress/today
//
// Returns every log the authenticated user has for today,
// each with its habit and category attached.
// ─────────────────────────────────────────────────────────────────────────────
const getToday = async (req, res, next) => {
  try {
    const userId  = req.user.id;
    const date    = today();

    const logs = await ProgressLog.findAll({
      where: { userId, date },
      include: [habitInclude],
      order: [[{ model: Habit, as: 'habit' }, 'categoryId', 'ASC'],
               [{ model: Habit, as: 'habit' }, 'order', 'ASC']],
    });

    res.json({
      success: true,
      date,
      count:     logs.length,
      completed: logs.filter((l) => l.completed).length,
      logs,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/progress/stats?date=YYYY-MM-DD   (date is optional, defaults to today)
//
// Builds a per-category summary for the authenticated user:
//   - total habits in the category
//   - how many the user has logged as completed
//   - completion percentage
//   - total minutes logged
//   - habit-level detail (name, icon, log if it exists)
//
// Response:
// {
//   success: true,
//   date: "2026-04-10",
//   overall: { completed, total, percentage },
//   categories: [
//     {
//       id, name, icon, color, gradientFrom, gradientTo,
//       stats: { total, completed, percentage, totalDuration },
//       habits: [
//         { id, name, icon, unit, log: { completed, duration, quantity, notes } | null }
//       ]
//     }
//   ]
// }
// ─────────────────────────────────────────────────────────────────────────────
const getStats = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const date   = req.query.date || today();

    // Validate the date param if supplied
    if (req.query.date && !/^\d{4}-\d{2}-\d{2}$/.test(req.query.date)) {
      return res.status(400).json({
        success: false,
        message: 'date query param must be YYYY-MM-DD',
      });
    }

    // Load all categories → habits (global + user's custom) → logs for this user+date.
    // `required: false` on ProgressLog means habits with no log still appear.
    const categories = await Category.findAll({
      attributes: ['id', 'name', 'description', 'icon', 'color', 'gradientFrom', 'gradientTo'],
      include: [
        {
          model: Habit,
          as: 'habits',
          attributes: ['id', 'name', 'icon', 'unit', 'defaultDuration', 'order', 'userId'],
          // Include global habits (userId IS NULL) and this user's custom habits
          where: sequelize.literal(
            `("habits"."userId" IS NULL OR "habits"."userId" = ${sequelize.escape(userId)})`
          ),
          required: false,
          include: [
            {
              model: ProgressLog,
              as: 'progressLogs',
              where: { userId, date },
              required: false,         // LEFT JOIN — keep habits even with no log
              attributes: ['id', 'completed', 'duration', 'quantity', 'notes'],
            },
          ],
        },
      ],
      order: [['name', 'ASC']],
    });

    let overallCompleted = 0;
    let overallTotal     = 0;

    const categoryStats = categories.map((cat) => {
      const habits        = cat.habits;
      const completedCount = habits.filter(
        (h) => h.progressLogs.length > 0 && h.progressLogs[0].completed
      ).length;
      const totalDuration  = habits.reduce(
        (sum, h) => sum + (h.progressLogs[0]?.duration || 0),
        0
      );

      overallCompleted += completedCount;
      overallTotal     += habits.length;

      return {
        id:           cat.id,
        name:         cat.name,
        icon:         cat.icon,
        color:        cat.color,
        gradientFrom: cat.gradientFrom,
        gradientTo:   cat.gradientTo,
        stats: {
          total:         habits.length,
          completed:     completedCount,
          percentage:    habits.length > 0
            ? Math.round((completedCount / habits.length) * 100)
            : 0,
          totalDuration,
        },
        habits: habits
          .sort((a, b) => a.order - b.order)
          .map((h) => {
            const log = h.progressLogs[0] ?? null;
            return {
              id:              h.id,
              name:            h.name,
              icon:            h.icon,
              unit:            h.unit,
              defaultDuration: h.defaultDuration,
              userId:          h.userId,   // null = global, UUID = custom (owned by this user)
              log: log
                ? {
                    id:        log.id,
                    completed: log.completed,
                    duration:  log.duration,
                    quantity:  log.quantity,
                    notes:     log.notes,
                  }
                : null,
            };
          }),
      };
    });

    res.json({
      success: true,
      date,
      overall: {
        completed:  overallCompleted,
        total:      overallTotal,
        percentage: overallTotal > 0
          ? Math.round((overallCompleted / overallTotal) * 100)
          : 0,
      },
      categories: categoryStats,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/progress/date/:date
// ─────────────────────────────────────────────────────────────────────────────
const getProgressByDate = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { date } = req.params;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ success: false, message: 'date must be YYYY-MM-DD' });
    }

    const logs = await ProgressLog.findAll({
      where: { userId, date },
      include: [habitInclude],
      order: [[{ model: Habit, as: 'habit' }, 'order', 'ASC']],
    });

    res.json({ success: true, date, count: logs.length, logs });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/progress/range?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
// ─────────────────────────────────────────────────────────────────────────────
const getProgressByRange = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'startDate and endDate query params are required (YYYY-MM-DD)',
      });
    }

    const logs = await ProgressLog.findAll({
      where: {
        userId,
        date: { [Op.between]: [startDate, endDate] },
      },
      include: [habitInclude],
      order: [['date', 'ASC'], [{ model: Habit, as: 'habit' }, 'order', 'ASC']],
    });

    res.json({ success: true, startDate, endDate, count: logs.length, logs });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/progress/:id
// Users can only delete their own logs — userId check enforced in the WHERE.
// ─────────────────────────────────────────────────────────────────────────────
const deleteProgress = async (req, res, next) => {
  try {
    const log = await ProgressLog.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!log) {
      return res.status(404).json({ success: false, message: 'Progress log not found' });
    }

    await log.destroy();
    res.json({ success: true, message: 'Progress log deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  logProgress,
  getToday,
  getStats,
  getProgressByDate,
  getProgressByRange,
  deleteProgress,
};
