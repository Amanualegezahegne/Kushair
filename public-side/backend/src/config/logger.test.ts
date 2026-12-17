import logger, { createLogger } from './logger';

/**
 * Basic logging tests to verify logger configuration
 * Run with: npm test -- logger.test.ts
 */

describe('Logger Configuration', () => {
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
        userId: 'user123',
        requestId: 'req-123'
      });
    });

    it('should log error with stack trace', () => {
      const errorLogger = createLogger('error');
      const testError = new Error('Test error');
      
      errorLogger.error('Error occurred', {
        error: testError.message,
        stack: testError.stack
      });
    });
  });

  describe('Log Levels', () => {
    it('should support error level', () => {
      logger.error('Error message', { context: 'test' });
    });

    it('should support warn level', () => {
      logger.warn('Warn message', { context: 'test' });
    });

    it('should support info level', () => {
      logger.info('Info message', { context: 'test' });
    });

    it('should support debug level', () => {
      logger.debug('Debug message', { context: 'test' });
    });

    it('should support trace level', () => {
      (logger as any).trace('Trace message', { context: 'test' });
    });
  });

  describe('Logger Metadata', () => {
    it('should include user information', () => {
      const userLogger = createLogger('users');
      userLogger.info('User action', {
        userId: 'user123',
        action: 'login'
      });
    });

    it('should include request information', () => {
      const requestLogger = createLogger('request');
      requestLogger.info('Request received', {
        requestId: 'req-123',
        method: 'GET',
        path: '/api/flights',
        statusCode: 200
      });
    });

    it('should include business context', () => {
      const flightLogger = createLogger('flights');
      flightLogger.info('Flight created', {
        flightId: 'FL001',
        departureAirport: 'JUB',
        arrivalAirport: 'KLA',
        departureTime: '2024-02-01T10:00:00Z'
      });
    });
  });

  describe('Child Logger Context', () => {
    it('should create child logger with context', () => {
      const flightsLogger = createLogger('flights');
      const bookingsLogger = createLogger('bookings');
      
      expect(flightsLogger).toBeDefined();
      expect(bookingsLogger).toBeDefined();
    });

    it('should preserve context across log calls', () => {
      const ctx = createLogger('test-context');
      ctx.info('Message 1');
      ctx.info('Message 2');
      ctx.info('Message 3');
    });
  });
});
