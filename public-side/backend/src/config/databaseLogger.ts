import logger from './logger';
import { Sequelize } from 'sequelize';

/**
 * Database event logger
 * Logs important database connection and query events
 */
export function setupDatabaseLogging(sequelize: Sequelize): void {
  const dbLogger = logger.child({ context: 'database' });

  // Log successful connection
  sequelize.authenticate().then(() => {
    dbLogger.info('Database connection authenticated successfully', {
      host: (sequelize as any).config.host,
      port: (sequelize as any).config.port,
      database: (sequelize as any).config.database
    });
  }).catch((err: Error) => {
    dbLogger.error('Database connection authentication failed', {
      error: err.message,
      host: (sequelize as any).config.host,
      port: (sequelize as any).config.port,
      database: (sequelize as any).config.database
    });
  });

  // Log queries in development mode
  if (process.env.NODE_ENV === 'development') {
    // Cast to EventEmitter to enable 'on' method
    const sequelizeEmitter = sequelize as any;
    sequelizeEmitter.on('query', (options: any) => {
      dbLogger.debug('SQL Query', {
        query: options.sql,
        timing: `${options.timing}ms`
      });
    });
  }

  // Log connection pool events
  const pool = (sequelize as any).connectionManager?.pool;
  
  if (pool) {
    pool.on('error', (err: Error) => {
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
export function logDatabaseStatus(sequelize: Sequelize, status: 'connected' | 'disconnected' | 'error', details?: any): void {
  const dbLogger = logger.child({ context: 'database' });

  const message = `Database connection ${status}`;
  const meta = {
    status,
    host: (sequelize as any).config.host,
    port: (sequelize as any).config.port,
    database: (sequelize as any).config.database,
    ...(details && { details })
  };

  if (status === 'error') {
    dbLogger.error(message, meta);
  } else if (status === 'connected') {
    dbLogger.info(message, meta);
  } else {
    dbLogger.warn(message, meta);
  }
}

export default { setupDatabaseLogging, logDatabaseStatus };
