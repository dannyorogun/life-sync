/**
 * Like model
 *
 * One row per (user, post) pair — the unique index enforces one like per user
 * per post at the database level, making the toggle safe against race conditions.
 *
 * Relationships (defined in models/index.js):
 *   Like belongsTo User  (userId FK)
 *   Like belongsTo Post  (postId FK)
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Like = sequelize.define(
    'Like',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      userId: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      postId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
    },
    {
      tableName: 'likes',
      timestamps: true,
      indexes: [
        // Unique: one like per user per post
        { unique: true, fields: ['userId', 'postId'], name: 'likes_user_post_unique' },
        { fields: ['postId'] },
      ],
    }
  );

  return Like;
};
