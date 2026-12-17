# Logging Infrastructure Documentation

## Overview

This document describes the comprehensive logging infrastructure for the Kush Airline system. The logging system uses Winston, a robust Node.js logging library, to provide structured, multi-level logging with daily rotation, context tracking, and consistent formatting across all backend services.

## Architecture

The logging infrastructure is implemented consistently across both backend services:
- **Public Backend** (`public-side/backend`)
- **Admin Backend** (`admin-side/backend`)

Both services use the same logging framework and configuration patterns to ensure consistency.

## Features

### Core Features
- ✅ **Structured Logging**: JSON-formatted logs for easy parsing and analysis
- ✅ **Multiple Log Levels**: error, warn, info, debug, trace
- ✅ **Context Tracking**: Track logs by service, context, user ID, request ID, and admin role
- ✅ **Daily Log Rotation**: Automatic rotation at midnight UTC
- ✅ **Size-based Rotation**: Additional rotation when logs reach 10MB
- ✅ **Multiple Outputs**: 
  - Console output for development (with color coding)
  - File output for all environments
  - Separate audit logs for compliance
- ✅ **Request Tracking**: Each request gets a unique ID for correlation
- ✅ **Error Tracking**: Full stack traces and error context capture
- ✅ **Admin-specific Tracking**: Capture of admin user roles for audit trails (admin backend only)

### Log Files Created

The logging system creates three types of log files in the `logs/` directory:

1. **combined-%DATE%.log**: All logs (debug, info, warn, error, trace)
2. **error-%DATE%.log**: Only error-level logs for quick error diagnosis
3. **audit-%DATE%.log**: Info-level and above logs for compliance and regulatory requirements

**Date Format**: Files are named with format `YYYY-MM-DD` (e.g., `combined-2024-01-15.log`)

**Retention**: 30 days of logs are retained; older logs are automatically deleted

## Log Levels

The logging system supports 5 log levels (in order of severity):

| Level | Priority | Use Case | Notes |
|-------|----------|----------|-------|
| error | 0 | Critical errors preventing operations | Full stack trace included |
| warn | 1 | Warning conditions and potential issues | Often indicates investigation needed |
| info | 2 | General informational messages | Key business events, audit trail |
| debug | 3 | Detailed diagnostic information | Development and troubleshooting |
| trace | 4 | Very detailed diagnostic information | Detailed flow tracing (rarely used) |

**Default Level**: `info`

**Configuration**: Set `LOG_LEVEL` environment variable to override

## Configuration

### Environment Variables

```bash
# Log level: error, warn, info, debug, trace (default: info)
LOG_LEVEL=debug

# Node environment: development or production
NODE_ENV=development
```

### Logger Instances

Create context-specific loggers in your code:

```typescript
import logger, { createLogger } from '../config/logger';

// Get a logger for a specific context
const userLogger = createLogger('users');
const flightLogger = createLogger('flights');
const bookingLogger = createLogger('bookings');
```

## Log Format

### Console Format (Development)

```
TIMESTAMP [CONTEXT] [LEVEL] [REQUEST_ID] [USER_ID:ADMIN_ROLE] MESSAGE
```

**Example** (Public Backend):
```
2024-01-15 10:30:45 [request] [info] [a1b2c3d4] [user123] Request completed
2024-01-15 10:30:46 [flights] [info] [b2c3d4e5] [admin456] Flight created
```

**Example** (Admin Backend):
```
2024-01-15 10:30:45 [request] [info] [a1b2c3d4] [admin1:System_Admin] Request completed
2024-01-15 10:30:46 [flights] [info] [b2c3d4e5] [admin2:Flight_Manager] Flight created
```

### File Format (JSON)

Logs are stored as JSON for easy parsing and analysis:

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

## Usage Examples

### Basic Logging

```typescript
import { createLogger } from '../config/logger';

const logger = createLogger('users');

// Info level (most common)
logger.info('User logged in successfully', {
  userId: user.id,
  email: user.email
});

// Warn level (potential issues)
logger.warn('Multiple login attempts detected', {
  userId: user.id,
  attemptCount: 5
});

// Error level (critical issues)
logger.error('Database connection failed', {
  error: err.message,
  stack: err.stack,
  host: dbConfig.host
});

// Debug level (detailed information)
logger.debug('Processing flight search', {
  departure: 'JUB',
  arrival: 'KLA',
  date: '2024-02-01'
});

// Trace level (very detailed)
logger.trace('Checking seat availability', {
  flightId: 123,
  currentAvailable: 45,
  reserved: 15
});
```

### Request Logging (Automatic)

The request logging middleware automatically logs all HTTP requests:

```typescript
import requestLoggingMiddleware from '../middleware/requestLogger';

app.use(requestLoggingMiddleware);
```

This logs:
- Request method, path, and query parameters
- Response status code and processing duration
- User ID and admin role (if authenticated)
- Unique request ID for tracing
- User agent

**Console Example**:
```
2024-01-15 10:30:45 [request] [debug] [a1b2c3d4] [user123] Request received
2024-01-15 10:30:46 [request] [info] [a1b2c3d4] [user123] Request completed with 200ms
```

### Database Logging

Database logging is set up automatically on server startup:

```typescript
import { setupDatabaseLogging, logDatabaseStatus } from './config/databaseLogger';

const sequelize = await initializeDatabase();
setupDatabaseLogging(sequelize);
logDatabaseStatus(sequelize, 'connected');
```

This logs:
- Database connection events
- Connection pool status
- Query execution (in development mode)

### Error Handling with Logging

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

## Public Backend Examples

### Flight Management

```typescript
import { createLogger } from '../config/logger';

const flightLogger = createLogger('flights');

export async function createFlight(flightData: any, userId: string) {
  try {
    const flight = await Flight.create(flightData);
    
    flightLogger.info('Flight created successfully', {
      flightId: flight.id,
      departureAirport: flight.departureAirport,
      arrivalAirport: flight.arrivalAirport,
      departureTime: flight.departureTime,
      createdBy: userId,
      seatCount: flight.seatsTotal
    });
    
    return flight;
  } catch (err) {
    flightLogger.error('Failed to create flight', {
      error: err.message,
      createdBy: userId,
      stack: err.stack
    });
    
    throw err;
  }
}
```

### Booking Management

```typescript
import { createLogger } from '../config/logger';

const bookingLogger = createLogger('bookings');

export async function createBooking(bookingData: any, userId: string) {
  try {
    const booking = await Booking.create(bookingData);
    
    bookingLogger.info('Booking created successfully', {
      bookingId: booking.id,
      bookingReference: booking.bookingReference,
      flightId: booking.flightId,
      userId: userId,
      totalPrice: booking.totalPrice,
      passengerCount: booking.noPassengers
    });
    
    return booking;
  } catch (err) {
    bookingLogger.error('Booking creation failed', {
      error: err.message,
      userId,
      stack: err.stack
    });
    
    throw err;
  }
}
```

### Payment Processing

```typescript
import { createLogger } from '../config/logger';

const paymentLogger = createLogger('payments');

export async function processPayment(bookingId: string, amount: number, userId: string) {
  try {
    const result = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: 'usd',
      description: `Booking ${bookingId}`
    });
    
    paymentLogger.info('Payment processed successfully', {
      paymentId: result.id,
      bookingId,
      userId,
      amount,
      status: result.status
    });
    
    return result;
  } catch (err) {
    paymentLogger.error('Payment processing failed', {
      bookingId,
      userId,
      amount,
      error: err.message,
      stack: err.stack
    });
    
    throw err;
  }
}
```

## Admin Backend Examples

### Admin Flight Management (with Role Tracking)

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
      creatorRole: adminRole,
      seatCount: flight.seatsTotal,
      action: 'FLIGHT_CREATION'
    });
    
    return flight;
  } catch (err) {
    flightLogger.error('Failed to create flight', {
      error: err.message,
      createdBy: adminUserId,
      creatorRole: adminRole,
      stack: err.stack,
      action: 'FLIGHT_CREATION_FAILED'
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
      stack: err.stack,
      action: 'FLIGHT_CANCELLATION_FAILED'
    });
    
    throw err;
  }
}
```

### Admin User Management (Audit Trail)

```typescript
import { createLogger } from '../config/logger';

const userLogger = createLogger('users');

export async function createAdminUser(userData: any, creatorId: string, creatorRole: string) {
  try {
    const user = await User.create(userData);
    
    userLogger.info('Admin user created', {
      userId: user.id,
      email: user.email,
      userRole: user.role,
      createdBy: creatorId,
      creatorRole: creatorRole,
      action: 'ADMIN_USER_CREATED'
    });
    
    return user;
  } catch (err) {
    userLogger.error('Failed to create admin user', {
      email: userData.email,
      error: err.message,
      createdBy: creatorId,
      creatorRole: creatorRole,
      stack: err.stack,
      action: 'ADMIN_USER_CREATION_FAILED'
    });
    
    throw err;
  }
}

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
      stack: err.stack,
      action: 'ROLE_CHANGE_FAILED'
    });
    
    throw err;
  }
}
```

### Admin Booking Management (Refunds)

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
      stack: err.stack,
      action: 'REFUND_FAILED'
    });
    
    throw err;
  }
}
```

## Monitoring and Analysis

### Viewing Recent Logs

```bash
# View recent log entries in real-time
tail -f logs/combined-$(date +%Y-%m-%d).log | jq .

# View only errors
tail -f logs/error-$(date +%Y-%m-%d).log | jq .
```

### Searching Logs

```bash
# Find all actions by specific user
grep '"userId":"user123"' logs/combined-*.log

# Find all flights created
grep '"action":"FLIGHT_CREATION"' logs/audit-*.log

# Count actions by type
grep '"action"' logs/audit-*.log | jq -r '.action' | sort | uniq -c

# View all role changes
grep '"action":"ROLE_CHANGE"' logs/audit-*.log | jq .

# Monitor refund activity
grep '"action":"REFUND_PROCESSED"' logs/audit-*.log | jq .

# Search for errors by severity
grep '"level":"error"' logs/combined-*.log | jq .
```

## Best Practices

1. **Use Context**: Always specify context (e.g., 'users', 'flights', 'bookings') for log categorization
2. **Include IDs**: Always include relevant IDs (userId, bookingId, flightId, requestId) for correlation
3. **Add Action Field**: Include 'action' field to describe what was done for audit trails
4. **Include Metadata**: Add relevant metadata to aid debugging and analysis
5. **Log Important Events**: 
   - User authentication/authorization
   - Data modifications
   - Permission changes
   - Business-critical operations
6. **Avoid Sensitive Data**: Never log passwords, credit cards, or personal sensitive information
7. **Use Appropriate Levels**:
   - `error`: System failures, exceptions
   - `warn`: Potential issues, failed retries
   - `info`: Business events, audit trail
   - `debug`: Diagnostic information
   - `trace`: Very detailed flow tracing
8. **Request Correlation**: Use `requestId` to correlate logs across a single request lifecycle
9. **Admin-specific**: Include `adminRole` in admin backend logs for compliance
10. **Consistent Format**: Follow the same logging patterns across all services

## Log Retention and Compliance

### Retention Periods
- **Combined logs**: 30 days (retained automatically)
- **Error logs**: 30 days (retained automatically)
- **Audit logs**: 30 days minimum (should be archived for long-term compliance)

### Compliance Considerations
- Audit logs are suitable for regulatory compliance and audits
- All user actions are tracked with userId and timestamp
- Admin actions include role information for accountability
- Error logs provide evidence of system reliability
- Request IDs enable full request tracing for investigation

### Data Protection
- Logs do not contain passwords, payment card data, or sensitive PII
- Logs are stored locally in the application directory
- For production, consider encrypting log storage
- Archive audit logs to secure long-term storage for compliance

## Troubleshooting

### No Logs Appearing
1. Check the `logs/` directory exists and has write permissions
2. Verify `LOG_LEVEL` environment variable is set correctly
3. Check file permissions on the logs directory
4. Verify Winston is properly imported and configured
5. Check application startup logs for errors

### Logs Too Verbose
Increase `LOG_LEVEL` to reduce noise:
```bash
LOG_LEVEL=warn    # Only warnings and errors
LOG_LEVEL=error   # Only errors
```

### Disk Space Concerns
- Logs rotate daily and retain only 30 days
- Each service generates ~100MB per day at info level
- For production, consider external log aggregation (ELK Stack, Datadog, etc.)
- Adjust retention by modifying `maxDays: '30d'` in logger configuration

## Integration with External Services

The logging infrastructure can be extended to integrate with:

- **ELK Stack**: Elasticsearch, Logstash, Kibana for centralized log management
- **Datadog**: For cloud-based log aggregation and monitoring
- **Splunk**: For enterprise-grade log analysis
- **CloudWatch**: For AWS-based log storage (mentioned in design document)
- **Sentry**: For error tracking and monitoring

To add external transports, extend the logger configuration in `src/config/logger.ts`.

## Configuration Summary

### Public Backend Logger Configuration
```typescript
// File: public-side/backend/src/config/logger.ts

Features:
- 5 log levels: error, warn, info, debug, trace
- Console output (development with colors)
- Daily rotating file transports
- Max file size: 10MB
- Retention: 30 days
- 3 separate log files: combined, error, audit
- JSON format for file logs
- Structured context tracking
```

### Admin Backend Logger Configuration
```typescript
// File: admin-side/backend/src/config/logger.ts

Features:
- Same as public backend
- Plus admin role tracking for audit trails
- Request logging includes admin role
- Error logs include admin context
```

## Next Steps

1. Deploy and test logging in development environment
2. Monitor log volumes and adjust retention if needed
3. Set up monitoring/alerting for critical errors
4. Plan for log archival strategy for compliance
5. Consider implementing centralized log aggregation
6. Set up log-based dashboards for operational visibility

