const express = require('express');
const cors    = require('cors');

const authRoutes      = require('./routes/auth');
const categoryRoutes  = require('./routes/categories');
const habitRoutes     = require('./routes/habits');
const progressRoutes  = require('./routes/progress');
const dashboardRoutes = require('./routes/dashboard');
const postRoutes      = require('./routes/posts');
const errorHandler    = require('./middleware/errorHandler');

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

// API routes
app.use('/api/auth',      authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/habits',    habitRoutes);
app.use('/api/progress',  progressRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/posts',     postRoutes);

app.use(errorHandler);

module.exports = app;
