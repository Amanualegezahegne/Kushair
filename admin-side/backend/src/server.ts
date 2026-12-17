import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import { initializeDatabase, checkDatabaseHealth, closeDatabase, getConnectionPoolStats } from './config/database';
import { setupDatabaseLogging, logDatabaseStatus } from './config/databaseLogger';
import logger, { createLogger } from './config/logger';
import requestLoggingMiddleware from './middleware/requestLogger';

dotenv.config();

const app = express();
const appLogger = createLogger('server');

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLoggingMiddleware);

// Health check - basic readiness
app.get('/health', (req, res) => {
  appLogger.debug('Health check endpoint called');
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date(),
    service: 'kushair-admin-api',
    uptime: process.uptime()
  });
});

// Ready check - includes database health check
app.get('/ready', async (req, res) => {
  try {
    const dbHealthy = await checkDatabaseHealth();
    if (dbHealthy) {
      appLogger.debug('Ready check: database is healthy');
      res.status(200).json({
        status: 'ready',
        database: 'connected',
        timestamp: new Date(),
        poolStats: getConnectionPoolStats()
      });
    } else {
      appLogger.warn('Ready check: database is not healthy');
      res.status(503).json({
        status: 'not-ready',
        database: 'disconnected',
        timestamp: new Date()
      });
    }
  } catch (err) {
    appLogger.error('Ready check failed', { error: (err as Error).message });
    res.status(503).json({
      status: 'not-ready',
      database: 'error',
      timestamp: new Date(),
      error: (err as Error).message
    });
  }
});

// Pool stats endpoint (for monitoring)
app.get('/pool-stats', (req, res) => {
  res.status(200).json(getConnectionPoolStats());
});

// API Routes (to be implemented)
app.use('/api/v1/admin', (req, res) => {
  res.status(200).json({ message: 'Kush Airline Admin API v1' });
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  const errorLogger = createLogger('error');
  
  errorLogger.error('Unhandled error', {
    error: err.message,
    stack: err.stack,
    requestId: req.requestId,
    userId: req.userId,
    adminRole: req.adminRole,
    path: req.path,
    method: req.method
  });

  res.status(500).json({
    status: 'error',
    message: 'Internal server error',
    requestId: req.requestId
  });
});

const PORT = process.env.PORT || 5001;
async function startServer() {
  try {
    appLogger.info('Starting Kush Airline Admin API Server', {
      context: 'startup',
      nodeEnv: process.env.NODE_ENV || 'development',
      port: process.env.PORT || 5001
    });

    appLogger.info('Initializing database connection...');
    const sequelize = await initializeDatabase();
    
    // Setup database logging
    setupDatabaseLogging(sequelize);
    logDatabaseStatus(sequelize, 'connected');
    appLogger.info('Database connection initialized successfully');

    const server = app.listen(process.env.PORT || 5001, () => {
      const port = process.env.PORT || 5001;
      appLogger.info('Admin API Server started successfully', {
        context: 'startup',
        port,
        service: 'kushair-admin-api',
        healthCheck: `http://localhost:${port}/health`,
        readyCheck: `http://localhost:${port}/ready`
      });
    });

    // Graceful shutdown
    process.on('SIGTERM', async () => {
      appLogger.info('SIGTERM received, initiating graceful shutdown', { context: 'shutdown' });
      server.close(async () => {
        appLogger.info('HTTP server closed');
        await closeDatabase();
        appLogger.info('Database connection closed');
        process.exit(0);
      });
    });

    process.on('SIGINT', async () => {
      appLogger.info('SIGINT received, initiating graceful shutdown', { context: 'shutdown' });
      server.close(async () => {
        appLogger.info('HTTP server closed');
        await closeDatabase();
        appLogger.info('Database connection closed');
        process.exit(0);
      });
    });
  } catch (err) {
    appLogger.error('Failed to start server', {
      context: 'startup',
      error: (err as Error).message,
      stack: (err as Error).stack
    });
    process.exit(1);
  }
}

startServer();
