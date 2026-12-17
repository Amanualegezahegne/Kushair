"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sequelize = void 0;
exports.initializeDatabase = initializeDatabase;
exports.getSequelize = getSequelize;
exports.checkDatabaseHealth = checkDatabaseHealth;
exports.closeDatabase = closeDatabase;
exports.getConnectionPoolStats = getConnectionPoolStats;
const sequelize_1 = require("sequelize");
const dotenv_1 = __importDefault(require("dotenv"));
const console = __importStar(require("console"));
dotenv_1.default.config();
// Logger utility
class DatabaseLogger {
    debug(msg) {
        console.log(`[DB DEBUG] ${new Date().toISOString()} - ${msg}`);
    }
    info(msg) {
        console.log(`[DB INFO] ${new Date().toISOString()} - ${msg}`);
    }
    warn(msg) {
        console.warn(`[DB WARN] ${new Date().toISOString()} - ${msg}`);
    }
    error(msg, err) {
        if (err) {
            console.error(`[DB ERROR] ${new Date().toISOString()} - ${msg}`, err);
        }
        else {
            console.error(`[DB ERROR] ${new Date().toISOString()} - ${msg}`);
        }
    }
}
const dbLogger = new DatabaseLogger();
// Database configuration from environment variables
// Admin backend shares the same database as public backend
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USER || 'kushair_user',
    password: process.env.DB_PASSWORD || 'secure_password_123',
    database: process.env.DB_NAME || 'kushair_db'
};
// Connection pool configuration as per requirements
const poolConfig = {
    max: 10, // Maximum pool size
    min: 2, // Minimum pool size
    idle: 30000, // Idle timeout: 30 seconds
    acquire: 60000, // Acquire timeout: 60 seconds
    evict: 1000 // Evict every 1 second
};
// Retry configuration
const retryConfig = {
    maxRetries: 10,
    retryInterval: 5000 // 5 seconds between retries
};
/**
 * Initialize Sequelize instance with connection pooling
 * Includes retry logic for failed connections
 */
let sequelize = null;
exports.sequelize = sequelize;
let connectionAttempts = 0;
function createSequelizeInstance() {
    return new sequelize_1.Sequelize(dbConfig.database, dbConfig.username, dbConfig.password, {
        host: dbConfig.host,
        port: dbConfig.port,
        dialect: 'postgres',
        logging: process.env.NODE_ENV === 'development' ? (msg) => dbLogger.debug(msg) : false,
        pool: poolConfig,
        retry: {
            max: retryConfig.maxRetries,
            match: [
                /SequelizeConnectionError/,
                /SequelizeConnectionRefusedError/,
                /SequelizeHostNotFoundError/,
                /SequelizeHostNotReachableError/,
                /SequelizeInvalidConnectionError/,
                /SequelizeConnectionTimedOutError/,
                /ETIMEDOUT/,
                /EHOSTUNREACH/,
                /ECONNREFUSED/
            ]
        },
        quoteIdentifiers: true,
        define: {
            timestamps: true,
            underscored: true
        }
    });
}
/**
 * Initialize database connection with retry logic
 * Retries up to 10 times with 5-second intervals
 */
async function initializeDatabase() {
    if (sequelize) {
        return sequelize;
    }
    return new Promise((resolve, reject) => {
        function attemptConnection() {
            connectionAttempts++;
            dbLogger.info(`Attempting database connection (attempt ${connectionAttempts}/${retryConfig.maxRetries + 1}) to ${dbConfig.host}:${dbConfig.port}/${dbConfig.database}`);
            try {
                exports.sequelize = sequelize = createSequelizeInstance();
                // Test the connection
                sequelize
                    .authenticate()
                    .then(() => {
                    dbLogger.info('Database connection established successfully');
                    dbLogger.info(`Connection pool configured: min=${poolConfig.min}, max=${poolConfig.max}, idle=${poolConfig.idle}ms, acquire=${poolConfig.acquire}ms`);
                    resolve(sequelize);
                })
                    .catch((err) => {
                    dbLogger.error('Failed to authenticate database connection', err);
                    exports.sequelize = sequelize = null;
                    if (connectionAttempts <= retryConfig.maxRetries) {
                        dbLogger.info(`Retrying in ${retryConfig.retryInterval / 1000} seconds...`);
                        setTimeout(attemptConnection, retryConfig.retryInterval);
                    }
                    else {
                        dbLogger.error(`Failed to connect to database after ${connectionAttempts} attempts`);
                        reject(new Error(`Could not connect to database after ${connectionAttempts} attempts: ${err.message}`));
                    }
                });
            }
            catch (err) {
                dbLogger.error('Error creating Sequelize instance', err);
                exports.sequelize = sequelize = null;
                if (connectionAttempts <= retryConfig.maxRetries) {
                    dbLogger.info(`Retrying in ${retryConfig.retryInterval / 1000} seconds...`);
                    setTimeout(attemptConnection, retryConfig.retryInterval);
                }
                else {
                    reject(new Error(`Could not create database connection after ${connectionAttempts} attempts`));
                }
            }
        }
        attemptConnection();
    });
}
/**
 * Get the existing Sequelize instance
 * Throws error if not initialized
 */
function getSequelize() {
    if (!sequelize) {
        throw new Error('Database not initialized. Call initializeDatabase() first');
    }
    return sequelize;
}
/**
 * Health check function to verify database connectivity
 * Can be called by the application shell to verify readiness
 * Returns true if connection is healthy, false otherwise
 */
async function checkDatabaseHealth() {
    try {
        if (!sequelize) {
            dbLogger.warn('Database not initialized for health check');
            return false;
        }
        await sequelize.authenticate();
        dbLogger.debug('Database health check: OK');
        return true;
    }
    catch (err) {
        dbLogger.error('Database health check failed', err);
        return false;
    }
}
/**
 * Close database connection gracefully
 * Should be called on application shutdown
 */
async function closeDatabase() {
    if (sequelize) {
        try {
            dbLogger.info('Closing database connection...');
            await sequelize.close();
            exports.sequelize = sequelize = null;
            dbLogger.info('Database connection closed');
        }
        catch (err) {
            dbLogger.error('Error closing database connection', err);
            throw err;
        }
    }
}
/**
 * Get database connection statistics
 * Useful for monitoring pool usage
 */
function getConnectionPoolStats() {
    if (!sequelize) {
        return { error: 'Database not initialized' };
    }
    const pool = sequelize.connectionManager.pool;
    return {
        total: pool?.size || 0,
        idle: pool?.idleConnections?.length || 0,
        inUse: (pool?.size || 0) - (pool?.idleConnections?.length || 0),
        waiting: pool?.waitQueue?.length || 0,
        max: poolConfig.max,
        min: poolConfig.min
    };
}
//# sourceMappingURL=database.js.map