/**
 * Post model
 *
 * Represents a social post made by a user, assigned to a category.
 *
 * Relationships (defined in models/index.js):
 *   Post belongsTo User     (userId FK)
 *   Post belongsTo Category (categoryId FK)
 *   User hasMany Post       (CASCADE delete)
 *   Category hasMany Post   (RESTRICT delete)
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Post = sequelize.define(
    'Post',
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

      categoryId: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      imageUrl: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Image URL cannot be empty' },
        },
      },

      caption: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: null,
        validate: {
          len: { args: [0, 2200], msg: 'Caption cannot exceed 2200 characters' },
        },
      },
    },
    {
      tableName: 'posts',
      timestamps: true,
      indexes: [
        { fields: ['userId'] },
        { fields: ['categoryId'] },
        { fields: ['createdAt'] },
      ],
    }
  );

  return Post;
};
