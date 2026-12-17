# Logging Infrastructure Guide - Public Backend

## Overview

This document describes the centralized logging infrastructure for the Kush Airline public backend service. The logging system uses Winston, a robust logging library, to provide structured, multi-level logging with support for file rotation, context tracking, and multiple transports.

## Features

- **Structured Logging**: JSON-formatted logs for easy parsing and analysis
- **Multiple Log Levels**: debug, info, warn, error
- **Context Tracking**: Track logs by service, context, user ID, and request ID
- **Automatic Log Rotation**: Logs are automatically rotated when they reach 10MB
- **Multiple Outputs**: Console output for development, file output for production
- **Separate Log Files**: Dedicated files for errors, audit logs, and all operations
- **Request Tracking**: Each request gets a unique ID for correlation across logs
- **Database Logging**: Automatic logging of database connection events and queries

## Log Files

The logging system creates the following log files in the `logs/` directory:

1. **combined.log**: All logs (debug, info, warn, error)
2. **error.log**: Only error-level logs
3. **audit.log**: Info-level and above logs (suitable for compliance/audit)

Each log file is rotated when it reaches 10MB, with up to 10 historical files retained.

## Usage

### Basic Logging

```typescript
import logger, { createLogger } from '../config/logger';

// Get a logger for a specific context
const userLogger = createLogger('users');

userLogger.info('User created successfully', {
  userId: user.id,
  email: user.email
});

userLogger.error('Failed to create user', {
  email: email,
  error: err.message
});
```

### Log Levels

- **debug**: Detailed information for diagnosing problems (development only)
- **info**: General informational messages about system operations
- **warn**: Warning messages about potentially problematic situations
- **error**: Error messages for problems that prevent operations

### Request Logging

The request logging middleware automatically logs:
- Request method, path, and query parameters
- Response status code and processing time
- User ID (if authenticated)
- Unique request ID for tracing

```typescript
import requestLoggingMiddleware from '../middleware/requestLogger';

app.use(requestLoggingMiddleware);
```

Access request tracking in route handlers:

```typescript
app.get('/api/resource', (req, res) => {
  const { requestId, userId } = req;
  logger.info('Processing resource request', {
    requestId,
    userId,
    context: 'resource'
  });
});
```

### Database Logging

Database logging is automatically set up when the server starts:

```typescript
import { setupDatabaseLogging, logDatabaseStatus } from '../config/databaseLogger';

const sequelize = await initializeDatabase();
setupDatabaseLogging(sequelize);
logDatabaseStatus(sequelize, 'connected');
```

This logs:
- Successful database connections
- Failed connection attempts
- SQL queries (development mode only)
- Connection pool errors

## Configuration

### Environment Variables

Control logging behavior with these environment variables:

```bash
# Log level: debug, info, warn, error (default: info)
LOG_LEVEL=debug

# Node environment
NODE_ENV=development
```

### Log Level Configuration

The log level can be set via the `LOG_LEVEL` environment variable:

```bash
# Production (less verbose)
LOG_LEVEL=info

# Development (more detailed)
LOG_LEVEL=debug
```

## Log Format

### Console Format (Development)

```
2024-01-15 10:30:45 [context] [level] [requestId] [userId] message
```

Example:
```
2024-01-15 10:30:45 [request] [info] [a1b2c3d4] [user123] Request completed
```

### File Format (JSON)

```json
{
  "timestamp": "2024-01-15 10:30:45",
  "level": "info",
  "context": "request",
  "message": "Request completed",
  "userId": "user123",
  "requestId": "a1b2c3d4",
  "meta": {
    "method": "GET",
    "path": "/api/users",
    "statusCode": 200,
    "duration": "45ms"
  }
}
```

## Examples

### User Authentication

```typescript
import { createLogger } from '../config/logger';

const authLogger = createLogger('auth');

export function login(email: string, password: string) {
  try {
    // Authenticate user
    const user = authenticateUser(email, password);
    
    authLogger.info('User login successful', {
      userId: user.id,
      email: user.email
    });
    
    return user;
  } catch (err) {
    authLogger.warn('Login attempt failed', {
      email: email,
      error: err.message
    });
    
    throw err;
  }
}
```

### Flight Creation (Admin)

```typescript
import { createLogger } from '../config/logger';

const flightLogger = createLogger('flights');

export async function createFlight(flightData: any, adminUserId: string) {
  try {
    const flight = await Flight.create(flightData);
    
    flightLogger.info('Flight created successfully', {
      flightId: flight.id,
      departureAirport: flight.departureAirport,
      arrivalAirport: flight.arrivalAirport,
      departureTime: flight.departureTime,
      createdBy: adminUserId
    });
    
    return flight;
  } catch (err) {
    flightLogger.error('Failed to create flight', {
      error: err.message,
      flightData: flightData,
      createdBy: adminUserId,
      stack: err.stack
    });
    
    throw err;
  }
}
```

### Error Handling

```typescript
import { createLogger } from '../config/logger';

const errorLogger = createLogger('error');

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  errorLogger.error('Unhandled error', {
    error: err.message,
    stack: err.stack,
    requestId: req.requestId,
    userId: req.userId,
    path: req.path,
    method: req.method
  });

  res.status(500).json({
    status: 'error',
    message: 'Internal server error',
    requestId: req.requestId
  });
});
```

## Best Practices

1. **Use Context**: Always specify the context (e.g., 'users', 'flights', 'bookings') for log categorization
2. **Include Metadata**: Add relevant metadata (IDs, counts, times) to aid debugging
3. **Log Important Events**: Log successful authentication, data modifications, and system events
4. **Avoid Sensitive Data**: Never log passwords, credit cards, or other sensitive information
5. **Use Appropriate Levels**: Use warn for potential issues, error for failures
6. **Request Correlation**: Use requestId to correlate logs across a single request lifecycle
7. **Production Ready**: Use info or warn level in production to minimize log volume

## Monitoring and Analysis

Log files can be monitored and analyzed using standard tools:

```bash
# View recent errors
tail -f logs/error.log

# Search for specific user activity
grep "userId.*user123" logs/audit.log

# Count errors by context
grep '"level":"error"' logs/combined.log | grep -o '"context":"[^"]*' | sort | uniq -c

# Monitor in real-time
tail -f logs/combined.log | grep '"level":"error"'
```

## Log Retention

- Combined logs: 10 files × 10MB = 100MB total
- Error logs: 10 files × 10MB = 100MB total
- Audit logs: 10 files × 10MB = 100MB total

For long-term archival, consider implementing periodic backup and cleanup procedures.

## Troubleshooting

### No logs appearing

1. Check the `logs/` directory exists
2. Verify `LOG_LEVEL` environment variable is set correctly
3. Check file permissions on the logs directory
4. Verify Winston is properly imported and configured

### Logs too verbose

Increase `LOG_LEVEL` to `warn` or `error`:
```bash
LOG_LEVEL=warn
```

### Disk space concerns

Reduce the number of retained files or implement external log aggregation and rotation.

## Next Steps

- Integrate with centralized log management (ELK Stack, Datadog, etc.)
- Set up log alerts for critical errors
- Implement log searching and filtering UI
- Archive old logs to cold storage
