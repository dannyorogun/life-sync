/**
 * commentController.js
 *
 * GET    /api/posts/:postId/comments              → all comments, oldest-first
 * POST   /api/posts/:postId/comments              → add comment
 * DELETE /api/posts/:postId/comments/:commentId   → delete own comment
 */

const { Comment, Post, User } = require('../models');

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/posts/:postId/comments
// ─────────────────────────────────────────────────────────────────────────────

const getComments = async (req, res, next) => {
  try {
    const { postId } = req.params;

    const post = await Post.findByPk(postId, { attributes: ['id'] });
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }

    const comments = await Comment.findAll({
      where: { postId },
      order: [['createdAt', 'ASC']],
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'name', 'username', 'avatar'],
        },
      ],
    });

    return res.json({ success: true, comments });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/posts/:postId/comments
// ─────────────────────────────────────────────────────────────────────────────

const createComment = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Comment text is required.' });
    }

    const post = await Post.findByPk(postId, { attributes: ['id'] });
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }

    const comment = await Comment.create({
      userId: req.user.id,
      postId,
      text: text.trim(),
    });

    const withAuthor = await Comment.findByPk(comment.id, {
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'name', 'username', 'avatar'],
        },
      ],
    });

    return res.status(201).json({ success: true, comment: withAuthor });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/posts/:postId/comments/:commentId
// ─────────────────────────────────────────────────────────────────────────────

const deleteComment = async (req, res, next) => {
  try {
    const { commentId } = req.params;

    const comment = await Comment.findOne({
      where: { id: commentId, userId: req.user.id },
    });

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found.' });
    }

    await comment.destroy();

    return res.json({ success: true, message: 'Comment deleted.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getComments, createComment, deleteComment };
