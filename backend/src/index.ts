import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import dotenv from 'dotenv';

// Import configurations and middleware
import { supabase } from './config/supabase';
import logger from './config/logger';
import { errorHandler } from './middleware/errorHandler';
import { authMiddleware } from './middleware/auth';
import { islamicMiddleware } from './middleware/islamic';

// Import routes
import authRoutes from './routes/auth';
import profileRoutes from './routes/profile';
import matchingRoutes from './routes/matching';
import messagingRoutes from './routes/messaging';
import subscriptionRoutes from './routes/subscription';
import onboardingRoutes from './routes/onboarding';
import stripeRoutes from './routes/stripe';

// Import services
import { SocketService } from './services/socketService';

// Load environment variables
dotenv.config();

const app = express();
const server = createServer(app);

// Basic middleware
app.use(helmet());
app.use(compression());
app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }));

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3001",
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'), // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.',
    code: 'RATE_LIMIT_EXCEEDED'
  }
});
app.use('/api', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Custom Islamic middleware (for prayer times, halal content, etc.)
app.use(islamicMiddleware);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version,
    islamicDate: req.islamicFeatures?.islamicDate
  });
});

// API routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/profiles', authMiddleware, profileRoutes);
app.use('/api/v1/matching', authMiddleware, matchingRoutes);
app.use('/api/v1/messaging', authMiddleware, messagingRoutes);
app.use('/api/v1/subscriptions', authMiddleware, subscriptionRoutes);
app.use('/api/v1/onboarding', authMiddleware, onboardingRoutes);
app.use('/api/v1/stripe', stripeRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    message: 'The requested resource does not exist',
    code: 'NOT_FOUND'
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Initialize Socket.IO service
const socketService = new SocketService(server);

// Database connection and server startup
async function startServer() {
  try {
    // Test Supabase connection
    const { data, error } = await supabase.from('users').select('count').limit(1);
    if (error && error.code !== 'PGRST116') {
      throw error;
    }
    logger.info('Supabase connection established successfully');

    const PORT = process.env.PORT || 3000;
    
    server.listen(PORT, () => {
      logger.info(`🕌 Faddl API Server running on port ${PORT}`);
      logger.info(`📱 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3001'}`);
      logger.info(`🔗 API Base URL: http://localhost:${PORT}/api/v1`);
      logger.info(`📊 Health Check: http://localhost:${PORT}/health`);
      
      // Log Islamic features status
      logger.info('🌙 Islamic features enabled: Prayer times, Halal content moderation, Cultural sensitivity');
    });

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  
  server.close(() => {
    logger.info('HTTP server closed');
  });
  
  try {
    await dbConfig.destroy();
    await redisClient.quit();
    logger.info('Database and Redis connections closed');
  } catch (error) {
    logger.error('Error during shutdown:', error);
  }
  
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT received, shutting down gracefully');
  
  server.close(() => {
    logger.info('HTTP server closed');
  });
  
  try {
    await dbConfig.destroy();
    await redisClient.quit();
    logger.info('Database and Redis connections closed');
  } catch (error) {
    logger.error('Error during shutdown:', error);
  }
  
  process.exit(0);
});

// Start the server
startServer();

export { app, server, socketService };