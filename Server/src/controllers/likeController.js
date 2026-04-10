/**
 * likeController.js
 *
 * POST /api/posts/:postId/like  → toggle like on/off
 *
 * Response: { success, liked, likeCount }
 */

const { Like, Post, sequelize } = require('../models');

const toggleLike = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const userId = req.user.id;

    const post = await Post.findByPk(postId, { attributes: ['id'] });
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }

    const existing = await Like.findOne({ where: { userId, postId } });

    if (existing) {
      await existing.destroy();
    } else {
      await Like.create({ userId, postId });
    }

    const likeCount = await Like.count({ where: { postId } });

    return res.json({ success: true, liked: !existing, likeCount });
  } catch (err) {
    next(err);
  }
};

module.exports = { toggleLike };
