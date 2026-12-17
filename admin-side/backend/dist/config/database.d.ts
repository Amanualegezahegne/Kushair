import { Sequelize } from 'sequelize';
/**
 * Initialize Sequelize instance with connection pooling
 * Includes retry logic for failed connections
 */
declare let sequelize: Sequelize | null;
/**
 * Initialize database connection with retry logic
 * Retries up to 10 times with 5-second intervals
 */
export declare function initializeDatabase(): Promise<Sequelize>;
/**
 * Get the existing Sequelize instance
 * Throws error if not initialized
 */
export declare function getSequelize(): Sequelize;
/**
 * Health check function to verify database connectivity
 * Can be called by the application shell to verify readiness
 * Returns true if connection is healthy, false otherwise
 */
export declare function checkDatabaseHealth(): Promise<boolean>;
/**
 * Close database connection gracefully
 * Should be called on application shutdown
 */
export declare function closeDatabase(): Promise<void>;
/**
 * Get database connection statistics
 * Useful for monitoring pool usage
 */
export declare function getConnectionPoolStats(): object;
export { sequelize };
//# sourceMappingURL=database.d.ts.map