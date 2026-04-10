/**
 * posts.js — /api/posts
 *
 * All routes require a valid JWT (authenticate middleware).
 *
 * Route order matters: static segments (/mine, /user/:id, /category/:id)
 * must be declared BEFORE the generic /:id wildcard, otherwise Express
 * would match the literal string "mine" as a post UUID.
 *
 * POST   /                                    create post (multipart/form-data)
 * GET    /                                    feed — all posts, newest first
 * GET    /mine                                current user's posts
 * GET    /user/:userId                        posts by a specific user
 * GET    /category/:categoryId                posts filtered by category
 * GET    /:id                                 single post
 * DELETE /:id                                 delete own post
 *
 * POST   /:postId/like                        toggle like
 * GET    /:postId/comments                    all comments, oldest-first
 * POST   /:postId/comments                    add comment
 * DELETE /:postId/comments/:commentId         delete own comment
 */

const { Router } = require('express');
const { authenticate }     = require('../middleware/auth');
const upload               = require('../middleware/upload');
const {
  createPost,
  getFeed,
  getPost,
  getPostsByUser,
  getPostsByCategory,
  getMyPosts,
  deletePost,
} = require('../controllers/postController');
const { toggleLike }                          = require('../controllers/likeController');
const { getComments, createComment, deleteComment } = require('../controllers/commentController');

const router = Router();

// ── All post routes are protected ─────────────────────────────────────────────
router.use(authenticate);

// ── Write ─────────────────────────────────────────────────────────────────────
router.post('/', upload.single('image'), createPost);

// ── Static-segment reads (must come before /:id) ──────────────────────────────
router.get('/mine',                  getMyPosts);
router.get('/user/:userId',          getPostsByUser);
router.get('/category/:categoryId',  getPostsByCategory);

// ── Generic reads ─────────────────────────────────────────────────────────────
router.get('/',    getFeed);
router.get('/:id', getPost);

// ── Delete ────────────────────────────────────────────────────────────────────
router.delete('/:id', deletePost);

// ── Social: likes ─────────────────────────────────────────────────────────────
router.post('/:postId/like', toggleLike);

// ── Social: comments ──────────────────────────────────────────────────────────
router.get   ('/:postId/comments',              getComments);
router.post  ('/:postId/comments',              createComment);
router.delete('/:postId/comments/:commentId',   deleteComment);

module.exports = router;
