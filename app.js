const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const taskRoutes = require('./routes/taskRoutes');

const app = express();

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());                        // Allow cross-origin requests
app.use(express.json());                // Parse JSON bodies
app.use(express.urlencoded({ extended: false })); // Parse URL-encoded bodies
app.use(morgan('dev'));                 // HTTP request logger

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'TaskFlow API is running 🚀',
    version: '1.0.0',
    endpoints: {
      tasks: '/api/tasks',
    },
  });
});

// ── API Routes ────────────────────────────────────────────────────────────────
app.use('/api/tasks', taskRoutes);

// ── Error Handling ────────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

module.exports = app;
