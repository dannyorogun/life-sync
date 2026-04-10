const express = require('express');
const { getAllCategories, getCategoryById } = require('../controllers/categoryController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/', getAllCategories);
router.get('/:id', getCategoryById);

module.exports = router;
