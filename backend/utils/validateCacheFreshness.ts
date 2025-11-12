import axios from 'axios';
import { log } from '$shared/services/log';

const NODE_URL = process.env.NODE_URL || 'https://cluster.node.turtlenetwork.eu';
const MAX_CACHE_LAG_BLOCKS = parseInt(process.env.MAX_CACHE_LAG_BLOCKS || '3', 10);

/**
 * Validates that cache data is fresh enough to trust.
 *
 * @param cacheHeight - Height from X-Cache-Height header
 * @param blockchainHeight - Optional current blockchain height (will fetch if not provided)
 * @param maxLagBlocks - Maximum acceptable lag in blocks (default: 3)
 * @returns true if cache is fresh, false if stale
 *
 * Usage:
 * ```
 * const response = await axios.get('https://cache.wavesducks.com/api/v1/addresses/...');
 * const cacheHeight = parseInt(response.headers['x-cache-height']);
 *
 * if (!await validateCacheFreshness(cacheHeight)) {
 *     throw new Error('Cache is too stale, rejecting request');
 * }
 * ```
 */
export async function validateCacheFreshness(
    cacheHeight: number,
    blockchainHeight?: number,
    maxLagBlocks: number = MAX_CACHE_LAG_BLOCKS,
): Promise<boolean> {
    try {
        // Get current blockchain height if not provided
        if (!blockchainHeight) {
            const { data } = await axios.get<{ height: number }>(`${NODE_URL}/blocks/height`);
            blockchainHeight = data.height;
        }

        const lag = blockchainHeight - cacheHeight;

        if (lag > maxLagBlocks) {
            log(`[CACHE-VALIDATION] Cache is stale: ${lag} blocks behind (max: ${maxLagBlocks})`);
            return false;
        }

        return true;
    } catch (error) {
        log(`[CACHE-VALIDATION] Error validating cache freshness:`, error);
        // On error, we assume cache is valid to avoid breaking functionality but we log the error for monitoring
        return true;
    }
}

/**
 * Extracts cache height from axios response headers.
 * Returns null if header is missing or invalid.
 */
export function extractCacheHeight(headers: Record<string, any>): number | null {
    const heightHeader = headers['x-cache-height'];
    if (!heightHeader) return null;

    const height = parseInt(heightHeader, 10);
    return isNaN(height) ? null : height;
}

export default validateCacheFreshness;
