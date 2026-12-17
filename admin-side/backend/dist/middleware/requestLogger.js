"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requestLoggingMiddleware = requestLoggingMiddleware;
const uuid_1 = require("uuid");
const logger_1 = __importDefault(require("../config/logger"));
/**
 * Request logging middleware for admin service
 * Logs all incoming requests with timing information
 * Attaches requestId, userId, and adminRole to request object
 */
function requestLoggingMiddleware(req, res, next) {
    // Generate unique request ID
    const requestId = (0, uuid_1.v4)();
    req.requestId = requestId;
    // Extract userId and role if authenticated (from JWT token in authorization header)
    // This assumes JWT middleware sets req.user
    const userId = req.user?.id || 'anonymous';
    const adminRole = req.user?.role || 'N/A';
    req.userId = userId;
    req.adminRole = adminRole;
    // Record request start time
    const startTime = Date.now();
    // Store original res.json function
    const originalJson = res.json.bind(res);
    // Override res.json to log response
    res.json = function (body) {
        const duration = Date.now() - startTime;
        // Log the request
        logger_1.default.info('Request completed', {
            context: 'request',
            requestId,
            userId,
            adminRole,
            method: req.method,
            path: req.path,
            query: req.query,
            statusCode: res.statusCode,
            duration: `${duration}ms`,
            userAgent: req.get('user-agent')
        });
        // Call original json function
        return originalJson(body);
    };
    // Log request start
    logger_1.default.debug('Request received', {
        context: 'request',
        requestId,
        userId,
        adminRole,
        method: req.method,
        path: req.path,
        query: req.query,
        userAgent: req.get('user-agent')
    });
    next();
}
exports.default = requestLoggingMiddleware;
//# sourceMappingURL=requestLogger.js.map