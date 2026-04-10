/**
 * upload.js
 *
 * Multer middleware using memory storage.
 * Files are held in req.file.buffer and streamed to Cloudinary
 * by the controller — nothing is written to disk.
 *
 * Accepts: jpeg, png, gif, webp — max 5 MB.
 */

const multer = require('multer');

const ALLOWED_TYPES  = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const fileFilter = (_req, file, cb) => {
  if (ALLOWED_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only jpeg, png, gif, and webp images are allowed'), false);
  }
};

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: MAX_SIZE_BYTES },
});

module.exports = upload;
