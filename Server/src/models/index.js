/**
 * models/index.js
 *
 * Initialises Sequelize, loads every model, and wires all associations.
 *
 * Association map
 * ───────────────
 *
 *  Category ──< Habit ──< ProgressLog >── User
 *
 *  Category  hasMany  Habit          (FK: habits.categoryId)
 *  Habit     belongsTo Category      (FK: habits.categoryId)
 *
 *  User      hasMany  ProgressLog    (FK: progress_logs.userId)
 *  ProgressLog belongsTo User        (FK: progress_logs.userId)
 *
 *  Habit     hasMany  ProgressLog    (FK: progress_logs.habitId)
 *  ProgressLog belongsTo Habit       (FK: progress_logs.habitId)
 *
 * Delete / update behaviour
 * ──────────────────────────
 *  User deleted      → all ProgressLogs CASCADE deleted
 *  Habit deleted     → blocked (RESTRICT) while ProgressLogs exist
 *  Category deleted  → blocked (RESTRICT) while Habits exist
 */

const { Sequelize } = require('sequelize');
const dbConfig = require('../config/database');

const env = process.env.NODE_ENV || 'development';
const config = dbConfig[env];

const sequelize = new Sequelize(config.database, config.username, config.password, {
  host: config.host,
  port: config.port,
  dialect: config.dialect,
  logging: config.logging,
  ...(config.dialectOptions && { dialectOptions: config.dialectOptions }),
});

// ── Load models ───────────────────────────────────────────────────────────────

const User        = require('./User')(sequelize);
const Category    = require('./Category')(sequelize);
const Habit       = require('./Habit')(sequelize);
const ProgressLog = require('./ProgressLog')(sequelize);
const Post        = require('./Post')(sequelize);
const Like        = require('./Like')(sequelize);
const Comment     = require('./Comment')(sequelize);

// ── Associations ──────────────────────────────────────────────────────────────

// Category  ──<  Habit
Category.hasMany(Habit, {
  foreignKey: { name: 'categoryId', allowNull: false },
  as: 'habits',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});
Habit.belongsTo(Category, {
  foreignKey: { name: 'categoryId', allowNull: false },
  as: 'category',
});

// User  ──<  ProgressLog
User.hasMany(ProgressLog, {
  foreignKey: { name: 'userId', allowNull: false },
  as: 'progressLogs',
  onDelete: 'CASCADE',   // purge logs when user is deleted
  onUpdate: 'CASCADE',
});
ProgressLog.belongsTo(User, {
  foreignKey: { name: 'userId', allowNull: false },
  as: 'user',
});

// Habit  ──<  ProgressLog
Habit.hasMany(ProgressLog, {
  foreignKey: { name: 'habitId', allowNull: false },
  as: 'progressLogs',
  onDelete: 'CASCADE',   // deleting a habit removes its logs (needed for custom habit deletion)
  onUpdate: 'CASCADE',
});
ProgressLog.belongsTo(Habit, {
  foreignKey: { name: 'habitId', allowNull: false },
  as: 'habit',
});

// ── Custom habit associations ─────────────────────────────────────────────────
// userId IS NULL → global habit; non-null → created by that user

User.hasMany(Habit, {
  foreignKey: { name: 'userId', allowNull: true },
  as: 'customHabits',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
Habit.belongsTo(User, {
  foreignKey: { name: 'userId', allowNull: true },
  as: 'owner',
});

// ── Post associations ─────────────────────────────────────────────────────────

// User  ──<  Post
User.hasMany(Post, {
  foreignKey: { name: 'userId', allowNull: false },
  as: 'posts',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
Post.belongsTo(User, {
  foreignKey: { name: 'userId', allowNull: false },
  as: 'author',
});

// Category  ──<  Post
Category.hasMany(Post, {
  foreignKey: { name: 'categoryId', allowNull: false },
  as: 'posts',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});
Post.belongsTo(Category, {
  foreignKey: { name: 'categoryId', allowNull: false },
  as: 'category',
});

// ── Like associations ─────────────────────────────────────────────────────────

// User  ──<  Like
User.hasMany(Like, {
  foreignKey: { name: 'userId', allowNull: false },
  as: 'likes',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
Like.belongsTo(User, {
  foreignKey: { name: 'userId', allowNull: false },
  as: 'user',
});

// Post  ──<  Like
Post.hasMany(Like, {
  foreignKey: { name: 'postId', allowNull: false },
  as: 'likes',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
Like.belongsTo(Post, {
  foreignKey: { name: 'postId', allowNull: false },
  as: 'post',
});

// ── Comment associations ──────────────────────────────────────────────────────

// User  ──<  Comment
User.hasMany(Comment, {
  foreignKey: { name: 'userId', allowNull: false },
  as: 'comments',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
Comment.belongsTo(User, {
  foreignKey: { name: 'userId', allowNull: false },
  as: 'author',
});

// Post  ──<  Comment
Post.hasMany(Comment, {
  foreignKey: { name: 'postId', allowNull: false },
  as: 'comments',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
Comment.belongsTo(Post, {
  foreignKey: { name: 'postId', allowNull: false },
  as: 'post',
});

// ── Exports ───────────────────────────────────────────────────────────────────

module.exports = { sequelize, Sequelize, User, Category, Habit, ProgressLog, Post, Like, Comment };
