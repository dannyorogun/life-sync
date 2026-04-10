const { Category, Habit } = require('../models');

const getAllCategories = async (req, res, next) => {
  try {
    const categories = await Category.findAll({
      include: [{ model: Habit, as: 'habits', order: [['order', 'ASC']] }],
      order: [['name', 'ASC']],
    });
    res.json({ categories });
  } catch (error) {
    next(error);
  }
};

const getCategoryById = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id, {
      include: [{ model: Habit, as: 'habits', order: [['order', 'ASC']] }],
    });
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json({ category });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllCategories, getCategoryById };
