const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { clerkMiddleware } = require('@clerk/express');

const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');
const noteRoutes = require('./routes/noteRoutes');
const userRoutes = require('./routes/userRoutes');
const folderRoutes = require('./routes/folderRoutes');

const app = express();

// Trust reverse proxy headers (for ngrok validation & rate-limiting)
app.set('trust proxy', 1);

// Security headers
app.use(helmet());

// CORS configuration (allow Vite client dev server)
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

// Rate limiting to prevent abuse
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Limit each IP to 1000 requests per window
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// Pino HTTP request logger
app.use(requestLogger);

// Mount Clerk middleware to inspect session tokens
app.use(clerkMiddleware());

// Body parsers (Routes configure body parser if needed, but we can do a fallback standard JSON parsing globally)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', timestamp: new Date() });
});

// Mount Routes
app.use('/api/v1', userRoutes);
app.use('/api/v1/notes', noteRoutes);
app.use('/api/v1/folders', folderRoutes);

// Catch-all 404 handler
app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

// Global Exception Handler Middleware
app.use(errorHandler);

module.exports = app;
