/**
 * User model
 *
 * Relationships (defined in models/index.js):
 *   User hasMany ProgressLog  (userId FK on progress_logs)
 *
 * Password is bcrypt-hashed automatically via hooks.
 * The toJSON override strips `password` from every serialized response.
 */

const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');

const BCRYPT_ROUNDS = 12;

module.exports = (sequelize) => {
  const User = sequelize.define(
    'User',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        comment: 'UUID primary key',
      },

      username: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: { name: 'users_username_unique', msg: 'Username already taken' },
        validate: {
          len: { args: [3, 50], msg: 'Username must be 3–50 characters' },
          is: {
            args: /^[a-zA-Z0-9_]+$/i,
            msg: 'Username may only contain letters, numbers, and underscores',
          },
        },
      },

      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
          len: { args: [2, 100], msg: 'Name must be 2–100 characters' },
          notEmpty: { msg: 'Name cannot be empty' },
        },
      },

      email: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: { name: 'users_email_unique', msg: 'Email already registered' },
        validate: {
          isEmail: { msg: 'Must be a valid email address' },
          notEmpty: { msg: 'Email cannot be empty' },
        },
      },

      password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          len: { args: [6, 255], msg: 'Password must be at least 6 characters' },
        },
      },

      avatar: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null,
      },
    },
    {
      tableName: 'users',
      timestamps: true, // createdAt, updatedAt

      hooks: {
        beforeCreate: async (user) => {
          user.password = await bcrypt.hash(user.password, BCRYPT_ROUNDS);
        },
        beforeUpdate: async (user) => {
          if (user.changed('password')) {
            user.password = await bcrypt.hash(user.password, BCRYPT_ROUNDS);
          }
        },
      },
    }
  );

  // ── Instance methods ──────────────────────────────────────────────────────

  /** Verify a plain-text password against the stored hash */
  User.prototype.comparePassword = function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
  };

  /** Never expose the hashed password in API responses */
  User.prototype.toJSON = function () {
    const values = { ...this.get() };
    delete values.password;
    return values;
  };

  return User;
};
