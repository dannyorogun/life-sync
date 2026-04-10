const express = require('express');
const { getTodaySummary, getWeeklyStats, getStreak } = require('../controllers/dashboardController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/today', getTodaySummary);
router.get('/weekly', getWeeklyStats);
router.get('/streak', getStreak);

module.exports = router;
