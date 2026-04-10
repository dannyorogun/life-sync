/**
 * Category model
 *
 * The three fixed life pillars: Mental | Spiritual | Physical.
 * Using ENUM enforces valid values at the DB level.
 *
 * Relationships (defined in models/index.js):
 *   Category hasMany Habit  (categoryId FK on habits)
 */

const { DataTypes } = require('sequelize');

const CATEGORY_NAMES = ['Mental', 'Spiritual', 'Physical'];

module.exports = (sequelize) => {
  const Category = sequelize.define(
    'Category',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      name: {
        type: DataTypes.ENUM(...CATEGORY_NAMES),
        allowNull: false,
        validate: {
          isIn: {
            args: [CATEGORY_NAMES],
            msg: `Category name must be one of: ${CATEGORY_NAMES.join(', ')}`,
          },
        },
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: null,
      },

      // UI theming — used by the frontend for gradient cards and badge colours
      icon: {
        type: DataTypes.STRING(10),
        allowNull: true,
        comment: 'Emoji icon displayed in the UI',
      },

      color: {
        type: DataTypes.STRING(20),
        allowNull: true,
        comment: 'Tailwind base colour name, e.g. "indigo"',
      },

      gradientFrom: {
        type: DataTypes.STRING(30),
        allowNull: true,
        comment: 'Tailwind from-* class, e.g. "from-indigo-500"',
      },

      gradientTo: {
        type: DataTypes.STRING(30),
        allowNull: true,
        comment: 'Tailwind to-* class, e.g. "to-purple-600"',
      },
    },
    {
      tableName: 'categories',
      timestamps: true,
      indexes: [
        { unique: true, fields: ['name'], name: 'categories_name_unique' },
      ],
    }
  );

  return Category;
};
