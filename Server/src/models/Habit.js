/**
 * Habit model
 *
 * Each Category has exactly 7 pre-seeded Habits.
 * Habits are global (shared across all users); only ProgressLog is user-specific.
 *
 * Relationships (defined in models/index.js):
 *   Habit belongsTo Category  (categoryId FK)
 *   Habit hasMany ProgressLog (habitId FK on progress_logs)
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Habit = sequelize.define(
    'Habit',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      // Foreign key — set via association in index.js
      categoryId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'categories', key: 'id' },
        onDelete: 'RESTRICT', // prevent deleting a category that still has habits
        onUpdate: 'CASCADE',
      },

      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Habit name cannot be empty' },
          len: { args: [2, 100], msg: 'Habit name must be 2–100 characters' },
        },
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: null,
      },

      icon: {
        type: DataTypes.STRING(10),
        allowNull: true,
        comment: 'Emoji representing this habit',
      },

      // What the quantity/duration value represents (minutes, hours, calories, glasses, count…)
      unit: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: 'minutes',
        validate: {
          notEmpty: { msg: 'Unit cannot be empty' },
        },
      },

      // Suggested starting value shown in the log form
      defaultDuration: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: 30,
        validate: {
          min: { args: [1], msg: 'defaultDuration must be at least 1' },
        },
        comment: 'Suggested default quantity (minutes, calories, glasses, etc.)',
      },

      // null  → global/seeded habit shared across all users
      // UUID  → custom habit created by that specific user
      userId: {
        type: DataTypes.UUID,
        allowNull: true,
        defaultValue: null,
      },

      // Display order within a category
      order: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: { args: [0], msg: 'Order must be ≥ 0' },
        },
      },
    },
    {
      tableName: 'habits',
      timestamps: true,
      indexes: [
        // Prevent a user creating two custom habits with the same name in one category.
        // NULL userId values are treated as distinct by Postgres so global habits
        // are protected by the seeder's findOrCreate instead.
        { unique: true, fields: ['categoryId', 'name', 'userId'], name: 'habits_category_name_user_unique' },
        // Fast lookup of all habits for a category, in order
        { fields: ['categoryId', 'order'] },
      ],
    }
  );

  return Habit;
};
