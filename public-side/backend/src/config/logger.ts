import winston from 'winston';
import path from 'path';
import fs from 'fs';
import DailyRotateFile from 'winston-daily-rotate-file';

// Ensure logs directory exists
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Define log levels with colors (including trace)
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
  trace: 4
};

const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  debug: 'blue',
  trace: 'gray'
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
    
    return JSON.stringify({
      timestamp,
      level,
      context,
      message,
      userId,
      requestId,
      ...(meta && Object.keys(meta).length > 0 && { meta })
    });
  })
);

// Define console format for development with color coding
const consoleFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.colorize({ all: true }),
  winston.format.printf(({ timestamp, level, message, context = 'app', userId = 'anonymous', requestId = 'N/A' }) => {
    return `${timestamp} [${context}] [${level}] [${requestId}] [${userId}] ${message}`;
  })
);

// Create logger instance
const logger = winston.createLogger({
  levels,
  level: process.env.LOG_LEVEL || 'info',
  format,
  defaultMeta: { service: 'kushair-public-api' },
  transports: [
    // Console transport for all logs (development)
    ...(process.env.NODE_ENV !== 'production'
      ? [
          new winston.transports.Console({
            format: consoleFormat
          })
        ]
      : []),

    // Daily rotating file transport for all logs
    new DailyRotateFile({
      filename: path.join(logsDir, 'combined-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      maxSize: '10m',
      maxDays: '30d',
      format: format,
      utc: true
    }),

    // Daily rotating file transport for error logs only
    new DailyRotateFile({
      filename: path.join(logsDir, 'error-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      level: 'error',
      maxSize: '10m',
      maxDays: '30d',
      format: format,
      utc: true
    }),

    // Daily rotating file transport for audit logs (info level and above)
    new DailyRotateFile({
      filename: path.join(logsDir, 'audit-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      level: 'info',
      maxSize: '10m',
      maxDays: '30d',
      format: format,
      utc: true
    })
  ]
});

// Export child loggers for different contexts
export const createLogger = (context: string) => {
  return logger.child({ context });
};

// Export main logger instance
export default logger;
