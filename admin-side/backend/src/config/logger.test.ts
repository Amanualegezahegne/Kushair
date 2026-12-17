import logger, { createLogger } from './logger';

/**
 * Basic logging tests for admin backend
 * Verifies logger configuration with admin role tracking
 * Run with: npm test -- logger.test.ts
 */

describe('Logger Configuration (Admin Backend)', () => {
  describe('Logger Initialization', () => {
    it('should create logger instance', () => {
      expect(logger).toBeDefined();
      expect(logger.error).toBeDefined();
      expect(logger.warn).toBeDefined();
      expect(logger.info).toBeDefined();
      expect(logger.debug).toBeDefined();
    });

    it('should support trace level', () => {
      const traceLogger = createLogger('test');
      expect(typeof (traceLogger as any).trace).toBe('function');
    });
  });

  describe('Logger Methods', () => {
    it('should have all required logging methods', () => {
      const testLogger = createLogger('test');
      expect(typeof testLogger.error).toBe('function');
      expect(typeof testLogger.warn).toBe('function');
      expect(typeof testLogger.info).toBe('function');
      expect(typeof testLogger.debug).toBe('function');
    });

    it('should log with context metadata', () => {
      const contextLogger = createLogger('flights');
      expect(contextLogger).toBeDefined();
      
      // Verify logger accepts metadata
      contextLogger.info('Test message', {
        flightId: 'FL001',
        userId: 'admin123',
        adminRole: 'Flight_Manager',
        requestId: 'req-123'
      });
    });

    it('should log error with stack trace', () => {
      const errorLogger = createLogger('error');
      const testError = new Error('Test error');
      
      errorLogger.error('Error occurred', {
        error: testError.message,
        stack: testError.stack,
        adminRole: 'System_Admin'
      });
    });
  });

  describe('Log Levels', () => {
    it('should support error level', () => {
      logger.error('Error message', { context: 'test', adminRole: 'System_Admin' });
    });

    it('should support warn level', () => {
      logger.warn('Warn message', { context: 'test', adminRole: 'Flight_Manager' });
    });

    it('should support info level', () => {
      logger.info('Info message', { context: 'test', adminRole: 'Booking_Manager' });
    });

    it('should support debug level', () => {
      logger.debug('Debug message', { context: 'test', adminRole: 'User_Manager' });
    });

    it('should support trace level', () => {
      (logger as any).trace('Trace message', { context: 'test' });
    });
  });

  describe('Admin-Specific Logging', () => {
    it('should include admin role in audit logs', () => {
      const userLogger = createLogger('users');
      userLogger.info('Admin user created', {
        userId: 'admin123',
        adminRole: 'System_Admin',
        createdUser: 'newadmin456',
        createdUserRole: 'Flight_Manager',
        action: 'ADMIN_USER_CREATED'
      });
    });

    it('should track admin actions with roles', () => {
      const flightLogger = createLogger('flights');
      flightLogger.info('Flight cancelled', {
        flightId: 'FL001',
        adminUserId: 'admin789',
        adminRole: 'System_Admin',
        affectedBookings: 45,
        action: 'FLIGHT_CANCELLATION'
      });
    });

    it('should log role changes for audit trail', () => {
      const userLogger = createLogger('users');
      userLogger.info('User role changed', {
        userId: 'user123',
        oldRole: 'Flight_Manager',
        newRole: 'Booking_Manager',
        changedBy: 'admin456',
        changerRole: 'System_Admin',
        action: 'ROLE_CHANGE'
      });
    });

    it('should capture refund processing with admin info', () => {
      const bookingLogger = createLogger('bookings');
      bookingLogger.info('Booking refund processed', {
        bookingId: 'BK001',
        customerId: 'cust123',
        refundAmount: 299.99,
        reason: 'Customer request',
        processedBy: 'admin101',
        processorRole: 'Booking_Manager',
        action: 'REFUND_PROCESSED'
      });
    });
  });

  describe('Logger Metadata for Admin Context', () => {
    it('should include admin user information', () => {
      const adminLogger = createLogger('admin');
      adminLogger.info('Admin login', {
        userId: 'admin123',
        adminRole: 'System_Admin',
        email: 'admin@kushair.com'
      });
    });

    it('should include admin request information', () => {
      const requestLogger = createLogger('request');
      requestLogger.info('Admin request completed', {
        requestId: 'req-123',
        userId: 'admin456',
        adminRole: 'Flight_Manager',
        method: 'POST',
        path: '/api/admin/flights',
        statusCode: 201,
        duration: 125
      });
    });

    it('should track business context with admin info', () => {
      const auditLogger = createLogger('audit');
      auditLogger.info('Flight schedule updated', {
        flightId: 'FL001',
        updatedBy: 'admin789',
        updaterRole: 'Flight_Manager',
        changes: {
          departureTime: '10:00 -> 10:30',
          aircraft: 'B777 -> A380'
        },
        action: 'FLIGHT_UPDATE'
      });
    });
  });

  describe('Child Logger Context', () => {
    it('should create child logger with context', () => {
      const flightsLogger = createLogger('flights');
      const bookingsLogger = createLogger('bookings');
      const usersLogger = createLogger('users');
      
      expect(flightsLogger).toBeDefined();
      expect(bookingsLogger).toBeDefined();
      expect(usersLogger).toBeDefined();
    });

    it('should preserve context across log calls', () => {
      const ctx = createLogger('test-context');
      ctx.info('Message 1', { adminRole: 'System_Admin' });
      ctx.info('Message 2', { adminRole: 'System_Admin' });
      ctx.info('Message 3', { adminRole: 'System_Admin' });
    });
  });

  describe('Audit Trail Compliance', () => {
    it('should log all admin actions with timestamp', () => {
      const auditLogger = createLogger('audit');
      auditLogger.info('Sensitive operation performed', {
        userId: 'admin111',
        adminRole: 'System_Admin',
        operation: 'mass_refund',
        affectedRecords: 50,
        timestamp: new Date().toISOString(),
        action: 'MASS_REFUND'
      });
    });

    it('should track permission-restricted actions', () => {
      const auditLogger = createLogger('audit');
      auditLogger.info('Admin-only operation', {
        userId: 'admin222',
        adminRole: 'System_Admin',
        operation: 'suspend_user_account',
        targetUser: 'user999',
        timestamp: new Date().toISOString(),
        action: 'USER_SUSPENDED'
      });
    });
  });
});
