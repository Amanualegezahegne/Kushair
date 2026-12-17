import { Request, Response, NextFunction } from 'express';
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
export declare function requestLoggingMiddleware(req: Request, res: Response, next: NextFunction): void;
export default requestLoggingMiddleware;
//# sourceMappingURL=requestLogger.d.ts.map