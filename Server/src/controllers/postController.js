/**
 * postController.js
 *
 * POST   /api/posts                      → create post
 * GET    /api/posts                      → feed
 * GET    /api/posts/mine                 → current user's posts
 * GET    /api/posts/user/:userId         → posts by user
 * GET    /api/posts/category/:categoryId → posts by category
 * GET    /api/posts/:id                  → single post
 * DELETE /api/posts/:id                  → delete own post
 *
 * Every post response includes:
 *   likeCount    – integer
 *   commentCount – integer
 *   isLiked      – boolean (relative to the authenticated user)
 *   comments     – 3 most recent comments with author, oldest-first
 */

const { Post, User, Category, Like, Comment, sequelize, Sequelize } = require('../models');
const cloudinary = require('../config/cloudinary');

const FEED_LIMIT    = 50;
const PREVIEW_LIMIT = 3;

// ── Query building helpers ────────────────────────────────────────────────────

/**
 * Subquery attributes injected into every Post SELECT.
 * Uses Sequelize.literal so counts arrive in one round-trip with no N+1.
 * Counts come back as PostgreSQL bigint strings — normalised by formatPost().
 */
const postAttributes = (userId) => ({
  include: [
    [
      Sequelize.literal(
        `(SELECT CAST(COUNT(*) AS INTEGER) FROM "likes" WHERE "likes"."postId" = "Post"."id")`
      ),
      'likeCount',
    ],
    [
      Sequelize.literal(
        `(SELECT CAST(COUNT(*) AS INTEGER) FROM "comments" WHERE "comments"."postId" = "Post"."id")`
      ),
      'commentCount',
    ],
    [
      Sequelize.literal(
        `(SELECT CAST(COUNT(*) AS INTEGER) FROM "likes" WHERE "likes"."postId" = "Post"."id" AND "likes"."userId" = ${sequelize.escape(userId)})`
      ),
      'isLiked',
    ],
  ],
});

/** Author + category includes, shared across all read queries */
const baseIncludes = [
  {
    model: User,
    as: 'author',
    attributes: ['id', 'name', 'username', 'avatar'],
  },
  {
    model: Category,
    as: 'category',
    attributes: ['id', 'name', 'icon', 'color'],
  },
];

/**
 * Include for preview comments (latest PREVIEW_LIMIT, returned oldest-first
 * after reversal in formatPost).  `separate: true` keeps this as a second
 * query so it doesn't fight with the parent LIMIT clause.
 */
const commentPreviewInclude = {
  model: Comment,
  as: 'comments',
  limit: PREVIEW_LIMIT,
  order: [['createdAt', 'DESC']],
  separate: true,
  include: [
    {
      model: User,
      as: 'author',
      attributes: ['id', 'name', 'username', 'avatar'],
    },
  ],
};

/** Normalise a Sequelize post instance into a plain, typed response object */
const formatPost = (post) => {
  const p = post.get ? post.get({ plain: true }) : { ...post };
  return {
    ...p,
    likeCount:    Number(p.likeCount    ?? 0),
    commentCount: Number(p.commentCount ?? 0),
    isLiked:      Number(p.isLiked      ?? 0) > 0,
    comments:     (p.comments ?? []).slice().reverse(), // chronological order
  };
};

// ── Cloudinary helpers ────────────────────────────────────────────────────────

const uploadToCloudinary = (buffer, mimetype) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder:          'lifesync/posts',
        resource_type:   'image',
        allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
        transformation:  [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    stream.end(buffer);
  });

const extractPublicId = (secureUrl) => {
  const parts     = secureUrl.split('/');
  const uploadIdx = parts.indexOf('upload');
  const withExt   = parts.slice(uploadIdx + 2).join('/');
  return withExt.replace(/\.[^/.]+$/, '');
};

// ── Shared fetch helper ───────────────────────────────────────────────────────

const fetchPosts = async (where = {}, userId, extra = {}) =>
  Post.findAll({
    where,
    attributes: postAttributes(userId),
    include: [...baseIncludes, commentPreviewInclude],
    order: [['createdAt', 'DESC']],
    limit: FEED_LIMIT,
    ...extra,
  });

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/posts
// ─────────────────────────────────────────────────────────────────────────────

const createPost = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'An image is required.' });
    }

    const { caption = '', categoryId } = req.body;

    if (!categoryId) {
      return res.status(400).json({ success: false, message: 'categoryId is required.' });
    }

    const category = await Category.findByPk(categoryId);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }

    const uploaded = await uploadToCloudinary(req.file.buffer, req.file.mimetype);

    const created = await Post.create({
      userId:     req.user.id,
      categoryId: category.id,
      imageUrl:   uploaded.secure_url,
      caption:    caption.trim() || null,
    });

    // Re-fetch with counts (new post always has 0 likes/comments)
    const post = await Post.findByPk(created.id, {
      attributes: postAttributes(req.user.id),
      include: [...baseIncludes, commentPreviewInclude],
    });

    return res.status(201).json({ success: true, post: formatPost(post) });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/posts
// ─────────────────────────────────────────────────────────────────────────────

const getFeed = async (req, res, next) => {
  try {
    const rows = await fetchPosts({}, req.user.id);
    return res.json({ success: true, posts: rows.map(formatPost) });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/posts/:id
// ─────────────────────────────────────────────────────────────────────────────

const getPost = async (req, res, next) => {
  try {
    const post = await Post.findByPk(req.params.id, {
      attributes: postAttributes(req.user.id),
      include: [...baseIncludes, commentPreviewInclude],
    });

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }

    return res.json({ success: true, post: formatPost(post) });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/posts/mine
// ─────────────────────────────────────────────────────────────────────────────

const getMyPosts = async (req, res, next) => {
  try {
    const rows = await fetchPosts({ userId: req.user.id }, req.user.id);
    return res.json({ success: true, posts: rows.map(formatPost) });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/posts/user/:userId
// ─────────────────────────────────────────────────────────────────────────────

const getPostsByUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.userId, {
      attributes: ['id', 'name', 'username', 'avatar'],
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const rows = await fetchPosts({ userId: req.params.userId }, req.user.id);
    return res.json({ success: true, user, posts: rows.map(formatPost) });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/posts/category/:categoryId
// ─────────────────────────────────────────────────────────────────────────────

const getPostsByCategory = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.categoryId, {
      attributes: ['id', 'name', 'icon', 'color'],
    });

    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }

    const rows = await fetchPosts({ categoryId: req.params.categoryId }, req.user.id);
    return res.json({ success: true, category, posts: rows.map(formatPost) });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/posts/:id
// ─────────────────────────────────────────────────────────────────────────────

const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }

    try {
      await cloudinary.uploader.destroy(extractPublicId(post.imageUrl));
    } catch (_) {
      console.warn(`[posts] Could not remove Cloudinary asset for post ${post.id}`);
    }

    await post.destroy();

    return res.json({ success: true, message: 'Post deleted.' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createPost, getFeed, getPost, getMyPosts,
  getPostsByUser, getPostsByCategory, deletePost,
};
