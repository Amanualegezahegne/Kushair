# Logging Infrastructure Guide - Admin Backend

## Overview

This document describes the centralized logging infrastructure for the Kush Airline admin backend service. The logging system uses Winston, a robust logging library, to provide structured, multi-level logging with support for file rotation, context tracking, and multiple transports. Admin-specific logging includes role and permission information for compliance.

## Features

- **Structured Logging**: JSON-formatted logs for easy parsing and analysis
- **Multiple Log Levels**: debug, info, warn, error
- **Context Tracking**: Track logs by service, context, user ID, admin role, and request ID
- **Admin Role Tracking**: Automatic capture of admin user role for audit trails
- **Automatic Log Rotation**: Logs are automatically rotated when they reach 10MB
- **Multiple Outputs**: Console output for development, file output for production
- **Separate Log Files**: Dedicated files for errors, audit logs, and all operations
- **Request Tracking**: Each request gets a unique ID for correlation across logs
- **Database Logging**: Automatic logging of database connection events and queries

## Log Files

The logging system creates the following log files in the `logs/` directory:

1. **combined.log**: All logs (debug, info, warn, error)
2. **error.log**: Only error-level logs
3. **audit.log**: Info-level and above logs (suitable for compliance/audit and regulatory requirements)

Each log file is rotated when it reaches 10MB, with up to 10 historical files retained.

## Usage

### Basic Logging

```typescript
import logger, { createLogger } from '../config/logger';

// Get a logger for a specific context
const userLogger = createLogger('users');

userLogger.info('Admin user created successfully', {
  userId: user.id,
  email: user.email,
  adminRole: 'Flight_Manager',
  createdBy: adminId
});

userLogger.error('Failed to create admin user', {
  email: email,
  error: err.message,
  adminRole: requesterRole
});
```

### Log Levels

- **debug**: Detailed information for diagnosing problems (development only)
- **info**: General informational messages about admin operations
- **warn**: Warning messages about potentially problematic situations
- **error**: Error messages for problems that prevent operations

### Request Logging (Admin-Specific)

The request logging middleware automatically logs:
- Request method, path, and query parameters
- Response status code and processing time
- User ID (admin user ID)
- Admin role for each request
- Unique request ID for tracing

```typescript
import requestLoggingMiddleware from '../middleware/requestLogger';

app.use(requestLoggingMiddleware);
```

Access request tracking in route handlers:

```typescript
app.post('/api/admin/flights', (req, res) => {
  const { requestId, userId, adminRole } = req;
  logger.info('Processing flight creation request', {
    requestId,
    userId,
    adminRole,
    context: 'flights'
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
2024-01-15 10:30:45 [context] [level] [requestId] [userId:adminRole] message
```

Example:
```
2024-01-15 10:30:45 [request] [info] [a1b2c3d4] [admin1:System_Admin] Request completed
2024-01-15 10:30:46 [flights] [info] [b2c3d4e5] [admin2:Flight_Manager] Flight created
```

### File Format (JSON)

```json
{
  "timestamp": "2024-01-15 10:30:45",
  "level": "info",
  "context": "flights",
  "message": "Flight created successfully",
  "userId": "admin1",
  "adminRole": "System_Admin",
  "requestId": "a1b2c3d4",
  "meta": {
    "flightId": "FL001",
    "departureAirport": "JUB",
    "arrivalAirport": "KLA",
    "createdBy": "admin1"
  }
}
```

## Examples

### Admin Authentication

```typescript
import { createLogger } from '../config/logger';

const authLogger = createLogger('auth');

export function adminLogin(email: string, password: string) {
  try {
    // Authenticate admin user
    const admin = authenticateAdmin(email, password);
    
    authLogger.info('Admin login successful', {
      userId: admin.id,
      email: admin.email,
      adminRole: admin.role
    });
    
    return admin;
  } catch (err) {
    authLogger.warn('Admin login attempt failed', {
      email: email,
      error: err.message
    });
    
    throw err;
  }
}
```

### Flight Management (Audit Trail)

```typescript
import { createLogger } from '../config/logger';

const flightLogger = createLogger('flights');

export async function createFlight(flightData: any, adminUserId: string, adminRole: string) {
  try {
    const flight = await Flight.create(flightData);
    
    flightLogger.info('Flight created successfully', {
      flightId: flight.id,
      departureAirport: flight.departureAirport,
      arrivalAirport: flight.arrivalAirport,
      departureTime: flight.departureTime,
      createdBy: adminUserId,
      creatorRole: adminRole
    });
    
    return flight;
  } catch (err) {
    flightLogger.error('Failed to create flight', {
      error: err.message,
      createdBy: adminUserId,
      creatorRole: adminRole,
      stack: err.stack
    });
    
    throw err;
  }
}

export async function cancelFlight(flightId: string, adminUserId: string, adminRole: string) {
  try {
    const flight = await Flight.findByPk(flightId);
    const bookings = await flight.getBookings();
    
    // Process cancellations
    await flight.update({ status: 'CANCELLED' });
    
    flightLogger.info('Flight cancelled', {
      flightId: flight.id,
      cancelledBy: adminUserId,
      cancellerRole: adminRole,
      affectedBookings: bookings.length,
      action: 'FLIGHT_CANCELLATION'
    });
    
    return flight;
  } catch (err) {
    flightLogger.error('Failed to cancel flight', {
      flightId,
      error: err.message,
      cancelledBy: adminUserId,
      cancellerRole: adminRole,
      stack: err.stack
    });
    
    throw err;
  }
}
```

### User Management with Role Changes

```typescript
import { createLogger } from '../config/logger';

const userLogger = createLogger('users');

export async function updateUserRole(userId: string, newRole: string, adminUserId: string, adminRole: string) {
  try {
    const user = await User.findByPk(userId);
    const oldRole = user.role;
    
    await user.update({ role: newRole });
    
    userLogger.info('User role changed', {
      userId: userId,
      oldRole: oldRole,
      newRole: newRole,
      changedBy: adminUserId,
      changerRole: adminRole,
      action: 'ROLE_CHANGE'
    });
    
    return user;
  } catch (err) {
    userLogger.error('Failed to update user role', {
      userId,
      newRole,
      error: err.message,
      changedBy: adminUserId,
      changerRole: adminRole,
      stack: err.stack
    });
    
    throw err;
  }
}
```

### Booking Refunds (Compliance)

```typescript
import { createLogger } from '../config/logger';

const bookingLogger = createLogger('bookings');

export async function processRefund(bookingId: string, reason: string, adminUserId: string, adminRole: string) {
  try {
    const booking = await Booking.findByPk(bookingId);
    const refundAmount = calculateRefund(booking, reason);
    
    // Process refund
    await processPayment(booking.paymentId, refundAmount, 'REFUND');
    
    bookingLogger.info('Booking refund processed', {
      bookingId: booking.id,
      customerId: booking.customerId,
      refundAmount: refundAmount,
      reason: reason,
      processedBy: adminUserId,
      processorRole: adminRole,
      action: 'REFUND_PROCESSED',
      timestamp: new Date().toISOString()
    });
    
    return { success: true, refundAmount };
  } catch (err) {
    bookingLogger.error('Failed to process refund', {
      bookingId,
      error: err.message,
      processedBy: adminUserId,
      processorRole: adminRole,
      stack: err.stack
    });
    
    throw err;
  }
}
```

### Error Handling with Admin Context

```typescript
import { createLogger } from '../config/logger';

const errorLogger = createLogger('error');

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  errorLogger.error('Unhandled error', {
    error: err.message,
    stack: err.stack,
    requestId: req.requestId,
    userId: req.userId,
    adminRole: req.adminRole,
    path: req.path,
    method: req.method,
    action: 'UNHANDLED_ERROR'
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
2. **Include Admin Info**: Always include userId and adminRole for audit trails
3. **Add Action Field**: Include an 'action' field to describe what was done (e.g., 'FLIGHT_CREATION', 'REFUND_PROCESSED')
4. **Include Metadata**: Add relevant metadata (IDs, counts, times) to aid debugging
5. **Log Important Events**: Log successful operations, data modifications, and permission changes
6. **Avoid Sensitive Data**: Never log passwords, credit cards, or other sensitive information
7. **Use Appropriate Levels**: Use warn for potential issues, error for failures
8. **Request Correlation**: Use requestId to correlate logs across a single request lifecycle
9. **Compliance Ready**: The audit.log file is suitable for regulatory compliance and audits
10. **Production Ready**: Use info or warn level in production to minimize log volume

## Monitoring and Analysis

Log files can be monitored and analyzed using standard tools:

```bash
# View recent admin actions
tail -f logs/audit.log | grep '"action"'

# Find all actions by specific admin
grep '"userId":"admin1"' logs/audit.log

# Count actions by type
grep '"action"' logs/audit.log | grep -o '"action":"[^"]*' | sort | uniq -c

# View all role changes
grep '"action":"ROLE_CHANGE"' logs/audit.log

# Monitor refund activity
grep '"action":"REFUND_PROCESSED"' logs/audit.log

# Search for errors by admin role
grep '"level":"error"' logs/combined.log | grep '"adminRole":"System_Admin"'
```

## Log Retention and Compliance

- Combined logs: 10 files × 10MB = 100MB total
- Error logs: 10 files × 10MB = 100MB total
- Audit logs: 10 files × 10MB = 100MB total (required for compliance)

**Important**: Audit logs should be archived regularly for compliance purposes. Consider implementing periodic backup and long-term storage procedures.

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
- Set up log alerts for critical errors and suspicious admin activities
- Implement log searching and filtering UI for admin dashboard
- Archive audit logs to cold storage for compliance
- Set up automated compliance reports from audit logs
