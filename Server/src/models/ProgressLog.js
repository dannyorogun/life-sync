/**
 * ProgressLog model
 *
 * Records a single user's activity on a single habit for a specific date.
 * The (userId, habitId, date) trio is UNIQUE — one log per habit per day.
 * Use an upsert (findOrCreate + update) to record or update a day's entry.
 *
 * Relationships (defined in models/index.js):
 *   ProgressLog belongsTo User  (userId FK)
 *   ProgressLog belongsTo Habit (habitId FK)
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ProgressLog = sequelize.define(
    'ProgressLog',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      // ── Foreign keys ────────────────────────────────────────────────────

      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE', // deleting a user removes all their logs
        onUpdate: 'CASCADE',
      },

      habitId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'habits', key: 'id' },
        onDelete: 'RESTRICT', // habits shouldn't be deleted while logs reference them
        onUpdate: 'CASCADE',
      },

      // ── Core tracking fields ────────────────────────────────────────────

      /** Calendar date this log belongs to (YYYY-MM-DD) */
      date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: {
          isDate: { msg: 'date must be a valid date (YYYY-MM-DD)' },
          notEmpty: { msg: 'date is required' },
        },
      },

      /** Whether the user considers this habit done for the day */
      completed: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      /** Time spent in minutes (null for non-time-based habits) */
      duration: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: null,
        validate: {
          min: { args: [0], msg: 'duration must be ≥ 0' },
        },
        comment: 'Time spent in minutes',
      },

      /**
       * Generic numeric quantity for non-time units:
       * calories consumed, glasses of water, reps, hours of sleep, etc.
       */
      quantity: {
        type: DataTypes.FLOAT,
        allowNull: true,
        defaultValue: null,
        validate: {
          min: { args: [0], msg: 'quantity must be ≥ 0' },
        },
        comment: 'Generic quantity: calories, glasses, reps, hours, etc.',
      },

      /** Free-text reflection or notes about this session */
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: null,
      },
    },
    {
      tableName: 'progress_logs',
      timestamps: true, // createdAt tracks when log was first created; updatedAt tracks last edit

      indexes: [
        // Enforce one log per (user, habit, date)
        {
          unique: true,
          name: 'progress_logs_user_habit_date_unique',
          fields: ['userId', 'habitId', 'date'],
        },
        // Fast lookup of all logs for a user on a specific date (dashboard queries)
        {
          name: 'progress_logs_user_date_idx',
          fields: ['userId', 'date'],
        },
        // Fast lookup of all logs for a habit (analytics)
        {
          name: 'progress_logs_habit_idx',
          fields: ['habitId'],
        },
      ],
    }
  );

  return ProgressLog;
};
