import express from 'express';
import * as cacheService from '../../services/CacheService/instance';
import ducksService from '../../services/DucksService';

const CacheRoutes = express.Router();

// In-memory cache with 2-minute TTL
const marketplaceCache: {
    data: any | null;
    timestamp: number;
} = {
    data: null,
    timestamp: 0,
};

const CACHE_TTL = 2 * 60 * 1000; // 2 minutes

CacheRoutes.get('/marketplace', async (req, res) => {
    try {
        // Check if cache is still valid
        const now = Date.now();
        if (marketplaceCache.data && now - marketplaceCache.timestamp < CACHE_TTL) {
            return res.json(marketplaceCache.data);
        }

        // Fetch fresh data from cache service in parallel
        const [ducks, turtles, mutants, canines, felines, eagles, items] = await Promise.all([
            ducksService.fetchDucksOnSale({ size: 200_000 }),
            cacheService.fetchTurtlesOnSale({ size: 200_000 }),
            cacheService.fetchMutantsOnSale({ size: 200_000 }),
            cacheService.fetchCaninesOnSale({ size: 200_000 }),
            cacheService.fetchFelinesOnSale({ size: 200_000 }),
            cacheService.fetchEaglesOnSale({ size: 200_000 }),
            cacheService.fetchArtefactsOnSale({ size: 200_000 }),
        ]);

        const result = {
            ducks,
            turtles: turtles.data,
            mutants: mutants.data,
            canines: canines.data,
            felines: felines.data,
            eagles: eagles.data,
            items: items.data,
            updatedAt: now,
        };

        // Update cache
        marketplaceCache.data = result;
        marketplaceCache.timestamp = now;

        res.json(result);
    } catch (error) {
        console.error('[CacheRoutes] Error fetching marketplace data:', error);
        res.status(500).json({ error: 'Failed to fetch marketplace data' });
    }
});

export default CacheRoutes;
