// Mock problematic imports BEFORE any other imports
jest.mock('$shared/utils/getEnv', () => ({
    getEnv: jest.fn(() => 'test'),
}));

jest.mock('$shared/utils/env', () => ({
    isDevEnv: jest.fn(() => false),
    isTestEnv: jest.fn(() => true),
    isProdEnv: jest.fn(() => false),
}));

jest.mock('$shared/services/log', () => ({
    logError: jest.fn(),
}));

jest.mock('$shared/domain/exceptions', () => ({
    httpClientErrorHandler: jest.fn((error: any, res: any) => {
        if (error && error.message === 'Item not found') {
            return res.status(404).json({ error: 'Item not found' });
        }
        return res.status(500).json({ error: 'Internal server error' });
    }),
}));

// CacheService mock (module path matches how routers import it)
jest.mock('../../../../services/CacheService', () => ({
    fetchItem: jest.fn(),
}));

import express from 'express';
import request from 'supertest';
import { API_ENDPOINTS, INVALID_ITEM_IDS, VALID_ITEM_IDS, createMockItem } from './items.constants';

const mockCacheService = require('../../../../services/CacheService');

describe('Items V2 API - Details', () => {
    let app: express.Application;

    beforeAll(() => {
        // require the router and mount it under the same base as in app
        const router = require('../../../../api/items/v2').default;
        app = express();
        app.use(API_ENDPOINTS.BASE, router);
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('returns item details for valid assetId', async () => {
        const mockItem = createMockItem(VALID_ITEM_IDS.ITEM_1);
        mockCacheService.fetchItem.mockResolvedValue(mockItem);

        const res = await request(app).get(API_ENDPOINTS.getItemDetails(VALID_ITEM_IDS.ITEM_1));

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('entity');
        expect(res.body.entity).toEqual(mockItem);
        expect(mockCacheService.fetchItem).toHaveBeenCalledTimes(1);
        expect(mockCacheService.fetchItem).toHaveBeenCalledWith(VALID_ITEM_IDS.ITEM_1);
    });

    it('returns 404 for non-existent item', async () => {
        mockCacheService.fetchItem.mockRejectedValue(new Error('Item not found'));

        const res = await request(app).get(API_ENDPOINTS.getItemDetails(INVALID_ITEM_IDS.INVALID));

        expect(res.status).toBe(404);
        expect(res.body).toHaveProperty('error');
        expect(res.body.error).toBe('Item not found');
    });

    it('returns 500 for service errors', async () => {
        mockCacheService.fetchItem.mockRejectedValue(new Error('Database is down'));

        const res = await request(app).get(API_ENDPOINTS.getItemDetails(VALID_ITEM_IDS.ITEM_1));

        expect(res.status).toBe(500);
        expect(res.body).toHaveProperty('error');
    });

    it('handles multiple concurrent requests', async () => {
        const items = [
            createMockItem(VALID_ITEM_IDS.ITEM_1),
            createMockItem(VALID_ITEM_IDS.ITEM_2),
            createMockItem(VALID_ITEM_IDS.ITEM_3),
        ];

        mockCacheService.fetchItem
            .mockResolvedValueOnce(items[0])
            .mockResolvedValueOnce(items[1])
            .mockResolvedValueOnce(items[2]);

        const reqs = Object.values(VALID_ITEM_IDS).map((id) => request(app).get(API_ENDPOINTS.getItemDetails(id)));
        const responses = await Promise.all(reqs);

        expect(responses.length).toBe(3);
        responses.forEach((r, idx) => {
            expect(r.status).toBe(200);
            expect(r.body.entity.assetId).toBe(Object.values(VALID_ITEM_IDS)[idx]);
        });
        expect(mockCacheService.fetchItem).toHaveBeenCalledTimes(3);
    });
});
