import winston from 'winston';
import path from 'path';
import fs from 'fs';

// Ensure logs directory exists
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Define log levels with colors
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3
};

const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  debug: 'blue'
};

winston.addColors(colors);

// Define custom format for structured logging
const format = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    const context = meta.context || 'app';
    const userId = meta.userId || 'anonymous';
    const requestId = meta.requestId || 'N/A';
    const adminRole = meta.adminRole || 'N/A';
    
    return JSON.stringify({
      timestamp,
      level,
      context,
      message,
      userId,
      adminRole,
      requestId,
      ...(meta && Object.keys(meta).length > 0 && { meta })
    });
  })
);

// Define console format for development with color coding
const consoleFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.colorize({ all: true }),
  winston.format.printf(({ timestamp, level, message, context = 'app', userId = 'anonymous', adminRole = 'N/A', requestId = 'N/A' }) => {
    return `${timestamp} [${context}] [${level}] [${requestId}] [${userId}:${adminRole}] ${message}`;
  })
);

// Create logger instance
const logger = winston.createLogger({
  levels,
  level: process.env.LOG_LEVEL || 'info',
  format,
  defaultMeta: { service: 'kushair-admin-api' },
  transports: [
    // Console transport for all logs (development)
    ...(process.env.NODE_ENV !== 'production'
      ? [
          new winston.transports.Console({
            format: consoleFormat
          })
        ]
      : []),

    // File transport for all logs
    new winston.transports.File({
      filename: path.join(logsDir, 'combined.log'),
      maxsize: 10485760, // 10MB
      maxFiles: 10,
      format: format
    }),

    // File transport for error logs only
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
      maxsize: 10485760, // 10MB
      maxFiles: 10,
      format: format
    }),

    // File transport for audit logs (info level and above)
    new winston.transports.File({
      filename: path.join(logsDir, 'audit.log'),
      level: 'info',
      maxsize: 10485760, // 10MB
      maxFiles: 10,
      format: format
    })
  ]
});

// Export child loggers for different contexts
export const createLogger = (context: string) => {
  return logger.child({ context });
};

// Export main logger instance
export default logger;
