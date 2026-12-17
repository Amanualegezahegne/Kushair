import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import logger from '../config/logger';

// Extend Express Request to include logging context
declare global {
  namespace Express {
    interface Request {
      requestId?: string;
      userId?: string;
      adminRole?: string;
    }
  }
}

/**
 * Request logging middleware for admin service
 * Logs all incoming requests with timing information
 * Attaches requestId, userId, and adminRole to request object
 */
export function requestLoggingMiddleware(req: Request, res: Response, next: NextFunction) {
  // Generate unique request ID
  const requestId = uuidv4();
  req.requestId = requestId;

  // Extract userId and role if authenticated (from JWT token in authorization header)
  // This assumes JWT middleware sets req.user
  const userId = (req as any).user?.id || 'anonymous';
  const adminRole = (req as any).user?.role || 'N/A';
  req.userId = userId;
  req.adminRole = adminRole;

  // Record request start time
  const startTime = Date.now();

  // Store original res.json function
  const originalJson = res.json.bind(res);

  // Override res.json to log response
  res.json = function (body: any) {
    const duration = Date.now() - startTime;

    // Log the request
    logger.info('Request completed', {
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
  logger.debug('Request received', {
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

export default requestLoggingMiddleware;
