/**
 * Comment model
 *
 * Relationships (defined in models/index.js):
 *   Comment belongsTo User  (as 'author')
 *   Comment belongsTo Post
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Comment = sequelize.define(
    'Comment',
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

      text: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Comment cannot be empty' },
          len: { args: [1, 500], msg: 'Comment must be between 1 and 500 characters' },
        },
      },
    },
    {
      tableName: 'comments',
      timestamps: true,
      indexes: [
        { fields: ['postId'] },
        { fields: ['userId'] },
      ],
    }
  );

  return Comment;
};
