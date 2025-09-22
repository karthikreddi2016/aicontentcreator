require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
const connectDB = require('./config/db'); // ✅ use MongoDB instead of Sequelize

// Import routes
const keywordRoutes = require('./routes/keywordRoutes');
const outlineRoutes = require('./routes/outlineRoutes');
const draftRoutes = require('./routes/draftRoutes');
const seoRoutes = require('./routes/seoRoutes');
const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// ✅ Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Serve static files
app.use(express.static(path.join(__dirname, './')));

// API Routes
app.use('/api/generate/keywords', keywordRoutes);
app.use('/api/generate/outline', outlineRoutes);
app.use('/api/generate/draft', draftRoutes);
app.use('/api/generate/seo', seoRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);

// Serve HTML files
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index (1).html'));
});

app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'dashboard.html'));
});

app.get('/generate', (req, res) => {
  res.sendFile(path.join(__dirname, 'generate.html'));
});

app.get('/history', (req, res) => {
  res.sendFile(path.join(__dirname, 'history.html'));
});

app.get('/settings', (req, res) => {
  res.sendFile(path.join(__dirname, 'settings.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Server error',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// ✅ Start server only once
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

module.exports = app;
