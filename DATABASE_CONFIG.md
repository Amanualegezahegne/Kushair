# Database Connection Pool Configuration

This document describes the database connection pool implementation using Sequelize ORM for the Kush Airline public and admin backends.

## Overview

Both the public and admin backends share a single PostgreSQL database with a managed connection pool. The connection pool is configured to handle multiple concurrent requests efficiently while minimizing resource usage.

## Architecture

### Connection Pool Configuration

The connection pool is configured with the following parameters:

| Parameter | Value | Description |
|-----------|-------|-------------|
| **Min Connections** | 2 | Minimum number of idle connections maintained in the pool |
| **Max Connections** | 10 | Maximum number of concurrent connections allowed |
| **Idle Timeout** | 30 seconds | Time before idle connections are closed |
| **Acquire Timeout** | 60 seconds | Maximum time to wait for a connection from the pool |
| **Connection Timeout** | 30 seconds | Time to wait for database connection establishment |

### Retry Logic

Connection failures are handled with automatic retry logic:

| Parameter | Value | Description |
|-----------|-------|-------------|
| **Max Retries** | 10 | Maximum number of connection retry attempts |
| **Retry Interval** | 5 seconds | Time between retry attempts |
| **Retry Triggers** | Specific error types | Errors that trigger automatic retry |

Errors that trigger retry:
- `SequelizeConnectionError`
- `SequelizeConnectionRefusedError`
- `SequelizeHostNotFoundError`
- `SequelizeHostNotReachableError`
- `SequelizeInvalidConnectionError`
- `SequelizeConnectionTimedOutError`
- `ETIMEDOUT` (socket timeout)
- `EHOSTUNREACH` (host unreachable)
- `ECONNREFUSED` (connection refused)

## Implementation

### Database Configuration Module

**Location**: `public-side/backend/src/config/database.ts` and `admin-side/backend/src/config/database.ts`

#### Exported Functions

##### `initializeDatabase(): Promise<Sequelize>`
Initializes the database connection with retry logic. This function:
- Creates a Sequelize instance with connection pooling
- Attempts to authenticate with the database
- Retries up to 10 times with 5-second intervals on failure
- Logs all connection attempts and results
- Returns the initialized Sequelize instance

**Usage:**
```typescript
import { initializeDatabase } from './config/database';

const sequelize = await initializeDatabase();
```

##### `getSequelize(): Sequelize`
Gets the currently initialized Sequelize instance. Throws an error if the database has not been initialized.

**Usage:**
```typescript
import { getSequelize } from './config/database';

const sequelize = getSequelize();
```

##### `checkDatabaseHealth(): Promise<boolean>`
Performs a health check by attempting to authenticate with the database. Returns true if the connection is healthy, false otherwise.

**Usage:**
```typescript
import { checkDatabaseHealth } from './config/database';

const isHealthy = await checkDatabaseHealth();
```

##### `getConnectionPoolStats(): object`
Returns current connection pool statistics including:
- `total`: Total connections in the pool
- `idle`: Number of idle connections
- `inUse`: Number of connections in use
- `waiting`: Number of waiting requests
- `max`: Maximum pool size (10)
- `min`: Minimum pool size (2)

**Usage:**
```typescript
import { getConnectionPoolStats } from './config/database';

const stats = getConnectionPoolStats();
console.log(`Pool: ${stats.inUse}/${stats.total} connections in use`);
```

##### `closeDatabase(): Promise<void>`
Gracefully closes all database connections. Should be called during application shutdown.

**Usage:**
```typescript
import { closeDatabase } from './config/database';

await closeDatabase();
```

## Environment Configuration

The database connection is configured via environment variables:

```env
# Database Connection
DB_HOST=localhost
DB_PORT=5432
DB_USER=kushair_user
DB_PASSWORD=secure_password_123
DB_NAME=kushair_db

# Node Environment
NODE_ENV=development
```

## Server Integration

### Public Backend (src/server.ts)

The public backend initializes the database connection during startup:

```typescript
import { initializeDatabase, checkDatabaseHealth, closeDatabase } from './config/database';

async function startServer() {
  try {
    // Initialize database connection
    await initializeDatabase();
    
    // Start Express server
    const server = app.listen(PORT, () => {
      console.log(`API running on port ${PORT}`);
    });
    
    // Graceful shutdown
    process.on('SIGTERM', async () => {
      server.close(async () => {
        await closeDatabase();
        process.exit(0);
      });
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
```

### Admin Backend (src/server.ts)

The admin backend has the same initialization pattern as the public backend.

## Health Check Endpoints

Both backends expose health and readiness check endpoints:

### Health Check Endpoint
**Endpoint**: `GET /health`

Returns basic health information:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-17T10:30:00Z",
  "service": "kushair-public-api",
  "uptime": 1234.567
}
```

### Ready Check Endpoint
**Endpoint**: `GET /ready`

Returns readiness status including database connection status:
```json
{
  "status": "ready",
  "database": "connected",
  "timestamp": "2024-01-17T10:30:00Z",
  "poolStats": {
    "total": 5,
    "idle": 3,
    "inUse": 2,
    "waiting": 0,
    "max": 10,
    "min": 2
  }
}
```

If database is not connected:
```json
{
  "status": "not-ready",
  "database": "disconnected",
  "timestamp": "2024-01-17T10:30:00Z"
}
```

### Pool Statistics Endpoint
**Endpoint**: `GET /pool-stats`

Returns current connection pool statistics for monitoring.

## Error Handling

The database configuration includes comprehensive error handling:

### Connection Errors
Connection errors are automatically retried up to 10 times with 5-second intervals. These include:
- Network connection failures
- Host unreachable errors
- Connection timeout errors

### Authentication Errors
Authentication errors (invalid credentials) are logged but not retried, as retrying won't resolve authentication issues.

### Logging

All database operations are logged via the internal `DatabaseLogger`:
- Connection attempts (attempt number, host, port, database)
- Successful connections
- Connection failures
- Pool statistics
- Health check results

Logs include timestamps and are prefixed with `[DB DEBUG]`, `[DB INFO]`, `[DB WARN]`, or `[DB ERROR]` for easy filtering.

**Development Logging**: In development mode (`NODE_ENV=development`), all SQL queries are also logged.

## Monitoring

### Pool Monitoring

Monitor connection pool health using the pool statistics endpoint:
```bash
curl http://localhost:5000/pool-stats
```

Expected output:
```json
{
  "total": 5,
  "idle": 3,
  "inUse": 2,
  "waiting": 0,
  "max": 10,
  "min": 2
}
```

### Database Health Monitoring

The `/ready` endpoint can be used as a health check for container orchestration systems:
```bash
curl http://localhost:5000/ready
```

## Testing

Both backends include comprehensive test suites for database configuration:

**Public Backend**: `public-side/backend/src/config/database.test.ts`
**Admin Backend**: `admin-side/backend/src/config/database.test.ts`

Run tests with:
```bash
npm test
```

Tests verify:
- Database initialization
- Connection pooling configuration
- Retry logic behavior
- Health check functionality
- Pool statistics reporting
- Graceful shutdown

**Note**: Tests require a running PostgreSQL database. If the database is not available, tests will skip connection tests gracefully.

## Docker Deployment

When deployed via Docker Compose, the database connection is automatically established when the backend services start. The health checks ensure that:
1. Backend is ready before receiving traffic
2. Failed containers are restarted automatically
3. Pool statistics can be monitored

**docker-compose.yml configuration**:
```yaml
services:
  public-backend:
    image: kushair-public-backend
    environment:
      - DB_HOST=db
      - DB_PORT=5432
      - DB_USER=kushair_user
      - DB_PASSWORD=secure_password_123
      - DB_NAME=kushair_db
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:5000/ready"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s
```

## Troubleshooting

### "Database not initialized" Error
**Cause**: Function called before `initializeDatabase()` completes.
**Solution**: Always await `initializeDatabase()` before using the database.

### Connection Pool Exhaustion
**Symptoms**: Application hangs or throws "acquire timeout" errors.
**Cause**: Too many concurrent requests or connection leaks.
**Solution**:
1. Check pool statistics via `/pool-stats` endpoint
2. Review application logs for connection leaks
3. Increase max pool size if needed (not recommended as first step)
4. Optimize database queries to reduce execution time

### Connection Refused Errors
**Cause**: PostgreSQL server not running or not reachable.
**Solution**:
1. Verify PostgreSQL is running on `DB_HOST:DB_PORT`
2. Check `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` environment variables
3. Verify network connectivity to database server
4. Check PostgreSQL logs for errors

### Authentication Errors
**Cause**: Invalid credentials or user doesn't have necessary permissions.
**Solution**:
1. Verify `DB_USER` and `DB_PASSWORD` match PostgreSQL user
2. Ensure user has permissions on `DB_NAME` database
3. Check PostgreSQL user privileges: `GRANT ALL PRIVILEGES ON DATABASE kushair_db TO kushair_user;`

## Performance Considerations

### Connection Pool Sizing

The connection pool is sized for typical airline booking operations:
- Min 2: Maintains base capacity during low traffic
- Max 10: Handles peak traffic while limiting resource usage
- Idle timeout 30s: Prevents connection leaks
- Acquire timeout 60s: Gives slow queries time to complete

For high-traffic scenarios, consider:
1. Monitoring `/pool-stats` to identify bottlenecks
2. Increasing max pool size if approaching limits consistently
3. Optimizing slow queries
4. Implementing caching for frequently accessed data

### Timeout Configuration

- **30 second idle timeout**: Closes connections that haven't been used
- **60 second acquire timeout**: Allows complex queries to complete
- **30 second connection timeout**: Reasonable for local or nearby databases

Adjust these values based on network latency and query complexity.

## Security Considerations

1. **Credentials Management**: Database credentials are loaded from environment variables, never hardcoded
2. **Connection Pooling**: Reduces the need to create new connections, improving performance and security
3. **Error Logging**: Detailed errors are logged but not exposed to clients
4. **Health Checks**: Restricted to backend services; not exposed to public

## Requirements Mapping

This implementation satisfies the following requirements:

- **Requirement 13.1**: Database Schema Structure - Connection to PostgreSQL
- **Requirement 18.1**: Container Architecture - Health checks for Docker Compose
- **Requirement 18.4**: Environment Configuration - Uses environment variables
- **Requirement 19.1**: Backend Service Architecture - Connection pool for public backend

## References

- [Sequelize Documentation](https://sequelize.org/)
- [PostgreSQL Connection Pooling](https://www.postgresql.org/docs/current/runtime-config-connection.html)
- [Docker Compose Healthchecks](https://docs.docker.com/compose/compose-file/compose-file-v3/#healthcheck)
