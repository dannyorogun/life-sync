const { Op, fn, col, literal } = require('sequelize');
const { ProgressLog, Habit, Category, sequelize } = require('../models');

const getTodaySummary = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const today = new Date().toISOString().split('T')[0];

    const categories = await Category.findAll({
      include: [{
        model: Habit,
        as: 'habits',
        include: [{
          model: ProgressLog,
          as: 'progressLogs',
          where: { userId, date: today },
          required: false,
        }],
        order: [['order', 'ASC']],
      }],
    });

    const summary = categories.map((cat) => {
      const habits = cat.habits;
      const completed = habits.filter(
        (h) => h.progressLogs.length > 0 && h.progressLogs[0].completed
      ).length;
      const totalDuration = habits.reduce((acc, h) => {
        const log = h.progressLogs[0];
        return acc + (log ? log.duration || 0 : 0);
      }, 0);

      return {
        id: cat.id,
        name: cat.name,
        icon: cat.icon,
        color: cat.color,
        gradientFrom: cat.gradientFrom,
        gradientTo: cat.gradientTo,
        total: habits.length,
        completed,
        percentage: habits.length > 0 ? Math.round((completed / habits.length) * 100) : 0,
        totalDuration,
        habits: habits.map((h) => {
          const log = h.progressLogs[0] || null;
          return {
            id: h.id,
            name: h.name,
            icon: h.icon,
            unit: h.unit,
            defaultDuration: h.defaultDuration,
            log: log ? {
              id: log.id,
              completed: log.completed,
              duration: log.duration,
              quantity: log.quantity,
              notes: log.notes,
            } : null,
          };
        }),
      };
    });

    const overallCompleted = summary.reduce((a, c) => a + c.completed, 0);
    const overallTotal = summary.reduce((a, c) => a + c.total, 0);

    res.json({
      date: today,
      summary,
      overall: {
        completed: overallCompleted,
        total: overallTotal,
        percentage: overallTotal > 0 ? Math.round((overallCompleted / overallTotal) * 100) : 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getWeeklyStats = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 6);

    const startDate = weekAgo.toISOString().split('T')[0];
    const endDate = today.toISOString().split('T')[0];

    const logs = await ProgressLog.findAll({
      where: {
        userId,
        date: { [Op.between]: [startDate, endDate] },
        completed: true,
      },
      include: [{
        model: Habit,
        as: 'habit',
        include: [{ model: Category, as: 'category' }],
      }],
      order: [['date', 'ASC']],
    });

    // Build daily breakdown for the past 7 days
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayLogs = logs.filter((l) => l.date === dateStr);
      days.push({
        date: dateStr,
        completed: dayLogs.length,
        duration: dayLogs.reduce((a, l) => a + (l.duration || 0), 0),
      });
    }

    // Category breakdown
    const categoryStats = {};
    logs.forEach((log) => {
      const catName = log.habit.category.name;
      if (!categoryStats[catName]) {
        categoryStats[catName] = { completed: 0, duration: 0, color: log.habit.category.color };
      }
      categoryStats[catName].completed += 1;
      categoryStats[catName].duration += log.duration || 0;
    });

    res.json({ days, categoryStats, startDate, endDate });
  } catch (error) {
    next(error);
  }
};

const getStreak = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const today = new Date().toISOString().split('T')[0];

    // Get all dates with at least 1 completed habit
    const activeDates = await ProgressLog.findAll({
      where: { userId, completed: true },
      attributes: [[fn('DISTINCT', col('date')), 'date']],
      order: [['date', 'DESC']],
      raw: true,
    });

    const dateSet = new Set(activeDates.map((r) => r.date));
    let streak = 0;
    const check = new Date(today);

    while (true) {
      const dateStr = check.toISOString().split('T')[0];
      if (!dateSet.has(dateStr)) break;
      streak++;
      check.setDate(check.getDate() - 1);
    }

    res.json({ streak, activeDates: activeDates.map((r) => r.date) });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTodaySummary, getWeeklyStats, getStreak };
