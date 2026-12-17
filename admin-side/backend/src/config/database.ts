import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
import * as console from 'console';

dotenv.config();

// Logger utility
class DatabaseLogger {
  debug(msg: string) {
    console.log(`[DB DEBUG] ${new Date().toISOString()} - ${msg}`);
  }

  info(msg: string) {
    console.log(`[DB INFO] ${new Date().toISOString()} - ${msg}`);
  }

  warn(msg: string) {
    console.warn(`[DB WARN] ${new Date().toISOString()} - ${msg}`);
  }

  error(msg: string, err?: Error) {
    if (err) {
      console.error(`[DB ERROR] ${new Date().toISOString()} - ${msg}`, err);
    } else {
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
let sequelize: Sequelize | null = null;
let connectionAttempts = 0;

function createSequelizeInstance(): Sequelize {
  return new Sequelize(
    dbConfig.database,
    dbConfig.username,
    dbConfig.password,
    {
      host: dbConfig.host,
      port: dbConfig.port,
      dialect: 'postgres',
      logging: process.env.NODE_ENV === 'development' ? (msg: string) => dbLogger.debug(msg) : false,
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
    }
  );
}

/**
 * Initialize database connection with retry logic
 * Retries up to 10 times with 5-second intervals
 */
export async function initializeDatabase(): Promise<Sequelize> {
  if (sequelize) {
    return sequelize;
  }

  return new Promise((resolve, reject) => {
    function attemptConnection() {
      connectionAttempts++;
      dbLogger.info(
        `Attempting database connection (attempt ${connectionAttempts}/${retryConfig.maxRetries + 1}) to ${dbConfig.host}:${dbConfig.port}/${dbConfig.database}`
      );

      try {
        sequelize = createSequelizeInstance();

        // Test the connection
        sequelize
          .authenticate()
          .then(() => {
            dbLogger.info('Database connection established successfully');
            dbLogger.info(
              `Connection pool configured: min=${poolConfig.min}, max=${poolConfig.max}, idle=${poolConfig.idle}ms, acquire=${poolConfig.acquire}ms`
            );
            resolve(sequelize!);
          })
          .catch((err: Error) => {
            dbLogger.error('Failed to authenticate database connection', err);
            sequelize = null;

            if (connectionAttempts <= retryConfig.maxRetries) {
              dbLogger.info(
                `Retrying in ${retryConfig.retryInterval / 1000} seconds...`
              );
              setTimeout(attemptConnection, retryConfig.retryInterval);
            } else {
              dbLogger.error(
                `Failed to connect to database after ${connectionAttempts} attempts`
              );
              reject(
                new Error(
                  `Could not connect to database after ${connectionAttempts} attempts: ${err.message}`
                )
              );
            }
          });
      } catch (err) {
        dbLogger.error('Error creating Sequelize instance', err as Error);
        sequelize = null;

        if (connectionAttempts <= retryConfig.maxRetries) {
          dbLogger.info(
            `Retrying in ${retryConfig.retryInterval / 1000} seconds...`
          );
          setTimeout(attemptConnection, retryConfig.retryInterval);
        } else {
          reject(
            new Error(
              `Could not create database connection after ${connectionAttempts} attempts`
            )
          );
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
export function getSequelize(): Sequelize {
  if (!sequelize) {
    throw new Error(
      'Database not initialized. Call initializeDatabase() first'
    );
  }
  return sequelize;
}

/**
 * Health check function to verify database connectivity
 * Can be called by the application shell to verify readiness
 * Returns true if connection is healthy, false otherwise
 */
export async function checkDatabaseHealth(): Promise<boolean> {
  try {
    if (!sequelize) {
      dbLogger.warn('Database not initialized for health check');
      return false;
    }

    await sequelize.authenticate();
    dbLogger.debug('Database health check: OK');
    return true;
  } catch (err) {
    dbLogger.error('Database health check failed', err as Error);
    return false;
  }
}

/**
 * Close database connection gracefully
 * Should be called on application shutdown
 */
export async function closeDatabase(): Promise<void> {
  if (sequelize) {
    try {
      dbLogger.info('Closing database connection...');
      await sequelize.close();
      sequelize = null;
      dbLogger.info('Database connection closed');
    } catch (err) {
      dbLogger.error('Error closing database connection', err as Error);
      throw err;
    }
  }
}

/**
 * Get database connection statistics
 * Useful for monitoring pool usage
 */
export function getConnectionPoolStats(): object {
  if (!sequelize) {
    return { error: 'Database not initialized' };
  }

  const pool = (sequelize as any).connectionManager.pool;
  return {
    total: pool?.size || 0,
    idle: pool?.idleConnections?.length || 0,
    inUse: (pool?.size || 0) - (pool?.idleConnections?.length || 0),
    waiting: pool?.waitQueue?.length || 0,
    max: poolConfig.max,
    min: poolConfig.min
  };
}

// Export Sequelize instance (lazy load on first access)
// Note: Use getSequelize() or initializeDatabase() for safer initialization
export { sequelize };
