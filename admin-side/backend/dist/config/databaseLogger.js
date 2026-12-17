"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupDatabaseLogging = setupDatabaseLogging;
exports.logDatabaseStatus = logDatabaseStatus;
const logger_1 = __importDefault(require("./logger"));
/**
 * Database event logger
 * Logs important database connection and query events
 */
function setupDatabaseLogging(sequelize) {
    const dbLogger = logger_1.default.child({ context: 'database' });
    // Log successful connection
    sequelize.authenticate().then(() => {
        dbLogger.info('Database connection authenticated successfully', {
            host: sequelize.config.host,
            port: sequelize.config.port,
            database: sequelize.config.database
        });
    }).catch((err) => {
        dbLogger.error('Database connection authentication failed', {
            error: err.message,
            host: sequelize.config.host,
            port: sequelize.config.port,
            database: sequelize.config.database
        });
    });
    // Log queries in development mode
    if (process.env.NODE_ENV === 'development') {
        // Cast to EventEmitter to enable 'on' method
        const sequelizeEmitter = sequelize;
        sequelizeEmitter.on('query', (options) => {
            dbLogger.debug('SQL Query', {
                query: options.sql,
                timing: `${options.timing}ms`
            });
        });
    }
    // Log connection pool events
    const pool = sequelize.connectionManager?.pool;
    if (pool) {
        pool.on('error', (err) => {
            dbLogger.error('Connection pool error', {
                error: err.message,
                stack: err.stack
            });
        });
    }
}
/**
 * Log database connection status
 * Useful for health checks and monitoring
 */
function logDatabaseStatus(sequelize, status, details) {
    const dbLogger = logger_1.default.child({ context: 'database' });
    const message = `Database connection ${status}`;
    const meta = {
        status,
        host: sequelize.config.host,
        port: sequelize.config.port,
        database: sequelize.config.database,
        ...(details && { details })
    };
    if (status === 'error') {
        dbLogger.error(message, meta);
    }
    else if (status === 'connected') {
        dbLogger.info(message, meta);
    }
    else {
        dbLogger.warn(message, meta);
    }
}
exports.default = { setupDatabaseLogging, logDatabaseStatus };
//# sourceMappingURL=databaseLogger.js.map