import { NextFunction, Request, Response } from 'express';
import appConfigsRepository from '../repository/app-config';

/**
 * Middleware that adds cache blockchain height to response headers.
 * This allows clients to detect stale cache data and reject it.
 *
 * Headers added:
 * - X-Cache-Height: Current blockchain height in cache
 * - X-Cache-Timestamp: When this height was processed (Unix timestamp)
 *
 * Clients should:
 * 1. Query blockchain height from node
 * 2. Compare with X-Cache-Height
 * 3. Reject response if gap > acceptable threshold
 */

export async function cacheHeightMiddleware(req: Request, res: Response, next: NextFunction) {
    try {
        const heights = await appConfigsRepository.getHeights();
        const currentHeight = heights['CURRENT_HEIGHT'];

        if (currentHeight) {
            res.setHeader('X-Cache-Height', currentHeight.toString());
            res.setHeader('X-Cache-Timestamp', Date.now().toString());
        }
    } catch (error) {
        // Don't fail the request if height check fails
        console.error('[CACHE-HEIGHT-MIDDLEWARE] Failed to get cache height:', error);
    }

    next();
}

export default cacheHeightMiddleware;
