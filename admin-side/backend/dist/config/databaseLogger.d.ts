import { Sequelize } from 'sequelize';
/**
 * Database event logger
 * Logs important database connection and query events
 */
export declare function setupDatabaseLogging(sequelize: Sequelize): void;
/**
 * Log database connection status
 * Useful for health checks and monitoring
 */
export declare function logDatabaseStatus(sequelize: Sequelize, status: 'connected' | 'disconnected' | 'error', details?: any): void;
declare const _default: {
    setupDatabaseLogging: typeof setupDatabaseLogging;
    logDatabaseStatus: typeof logDatabaseStatus;
};
export default _default;
//# sourceMappingURL=databaseLogger.d.ts.map