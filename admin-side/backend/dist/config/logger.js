"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createLogger = void 0;
const winston_1 = __importDefault(require("winston"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
// Ensure logs directory exists
const logsDir = path_1.default.join(process.cwd(), 'logs');
if (!fs_1.default.existsSync(logsDir)) {
    fs_1.default.mkdirSync(logsDir, { recursive: true });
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
winston_1.default.addColors(colors);
// Define custom format for structured logging
const format = winston_1.default.format.combine(winston_1.default.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), winston_1.default.format.errors({ stack: true }), winston_1.default.format.json(), winston_1.default.format.printf(({ timestamp, level, message, ...meta }) => {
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
}));
// Define console format for development with color coding
const consoleFormat = winston_1.default.format.combine(winston_1.default.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), winston_1.default.format.colorize({ all: true }), winston_1.default.format.printf(({ timestamp, level, message, context = 'app', userId = 'anonymous', adminRole = 'N/A', requestId = 'N/A' }) => {
    return `${timestamp} [${context}] [${level}] [${requestId}] [${userId}:${adminRole}] ${message}`;
}));
// Create logger instance
const logger = winston_1.default.createLogger({
    levels,
    level: process.env.LOG_LEVEL || 'info',
    format,
    defaultMeta: { service: 'kushair-admin-api' },
    transports: [
        // Console transport for all logs (development)
        ...(process.env.NODE_ENV !== 'production'
            ? [
                new winston_1.default.transports.Console({
                    format: consoleFormat
                })
            ]
            : []),
        // File transport for all logs
        new winston_1.default.transports.File({
            filename: path_1.default.join(logsDir, 'combined.log'),
            maxsize: 10485760, // 10MB
            maxFiles: 10,
            format: format
        }),
        // File transport for error logs only
        new winston_1.default.transports.File({
            filename: path_1.default.join(logsDir, 'error.log'),
            level: 'error',
            maxsize: 10485760, // 10MB
            maxFiles: 10,
            format: format
        }),
        // File transport for audit logs (info level and above)
        new winston_1.default.transports.File({
            filename: path_1.default.join(logsDir, 'audit.log'),
            level: 'info',
            maxsize: 10485760, // 10MB
            maxFiles: 10,
            format: format
        })
    ]
});
// Export child loggers for different contexts
const createLogger = (context) => {
    return logger.child({ context });
};
exports.createLogger = createLogger;
// Export main logger instance
exports.default = logger;
//# sourceMappingURL=logger.js.map