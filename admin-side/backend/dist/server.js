"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const database_1 = require("./config/database");
const databaseLogger_1 = require("./config/databaseLogger");
const logger_1 = require("./config/logger");
const requestLogger_1 = __importDefault(require("./middleware/requestLogger"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const appLogger = (0, logger_1.createLogger)('server');
// Middleware
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
app.use(requestLogger_1.default);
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
        const dbHealthy = await (0, database_1.checkDatabaseHealth)();
        if (dbHealthy) {
            appLogger.debug('Ready check: database is healthy');
            res.status(200).json({
                status: 'ready',
                database: 'connected',
                timestamp: new Date(),
                poolStats: (0, database_1.getConnectionPoolStats)()
            });
        }
        else {
            appLogger.warn('Ready check: database is not healthy');
            res.status(503).json({
                status: 'not-ready',
                database: 'disconnected',
                timestamp: new Date()
            });
        }
    }
    catch (err) {
        appLogger.error('Ready check failed', { error: err.message });
        res.status(503).json({
            status: 'not-ready',
            database: 'error',
            timestamp: new Date(),
            error: err.message
        });
    }
});
// Pool stats endpoint (for monitoring)
app.get('/pool-stats', (req, res) => {
    res.status(200).json((0, database_1.getConnectionPoolStats)());
});
// API Routes (to be implemented)
app.use('/api/v1/admin', (req, res) => {
    res.status(200).json({ message: 'Kush Airline Admin API v1' });
});
// Error handling middleware
app.use((err, req, res, next) => {
    const errorLogger = (0, logger_1.createLogger)('error');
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
        const sequelize = await (0, database_1.initializeDatabase)();
        // Setup database logging
        (0, databaseLogger_1.setupDatabaseLogging)(sequelize);
        (0, databaseLogger_1.logDatabaseStatus)(sequelize, 'connected');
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
                await (0, database_1.closeDatabase)();
                appLogger.info('Database connection closed');
                process.exit(0);
            });
        });
        process.on('SIGINT', async () => {
            appLogger.info('SIGINT received, initiating graceful shutdown', { context: 'shutdown' });
            server.close(async () => {
                appLogger.info('HTTP server closed');
                await (0, database_1.closeDatabase)();
                appLogger.info('Database connection closed');
                process.exit(0);
            });
        });
    }
    catch (err) {
        appLogger.error('Failed to start server', {
            context: 'startup',
            error: err.message,
            stack: err.stack
        });
        process.exit(1);
    }
}
startServer();
//# sourceMappingURL=server.js.map