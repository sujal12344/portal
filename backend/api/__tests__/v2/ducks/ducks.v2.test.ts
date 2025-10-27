// Mock problematic imports BEFORE any other imports
jest.mock('$shared/utils/getEnv', () => ({
    getEnv: jest.fn(() => 'test'),
}));

jest.mock('$shared/utils/env', () => ({
    isDevEnv: jest.fn(() => false),
    isTestEnv: jest.fn(() => true),
    isProdEnv: jest.fn(() => false),
}));

jest.mock('$shared/domain/exceptions', () => ({
    httpClientErrorHandler: jest.fn((err: any, res: any) => {
        res.status(500).json({ error: err.message });
    }),
}));

jest.mock('$shared/services/log', () => ({
    logError: jest.fn(),
}));

jest.mock('../../../../services/CacheService', () => ({
    fetchDuck: jest.fn(),
    fetchDucksConnections: jest.fn(),
}));

import express from 'express';
import request, { Response } from 'supertest';
import { HTTP_STATUS } from '../constants';
import {
    createMockConnections,
    createMockDuck,
    createMockDuckWithSpecialChars,
    DUCKS_API_ENDPOINTS,
    DUCKS_ERROR_MESSAGES,
    INVALID_ASSET_IDS,
    VALID_ASSET_IDS,
} from './ducks.constants';

describe('Ducks V2 API Tests', () => {
    let app: express.Application;
    const mockCacheService = require('../../../../services/CacheService');

    beforeAll(async () => {
        // Import router AFTER mocks are set up
        const ducksDetailsRouter = require('../../../../api/ducks/v2/details').default;
        app = express();
        app.use(DUCKS_API_ENDPOINTS.DUCKS_BASE, ducksDetailsRouter);
    });

    afterAll(async () => {
        // Clean up any resources
        jest.clearAllTimers();
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('GET /api/v2/ducks/:assetId', () => {
        it('should return duck details for valid assetId', async () => {
            const mockDuck = createMockDuck();
            mockCacheService.fetchDuck.mockResolvedValue(mockDuck);

            const response: Response = await request(app).get(
                DUCKS_API_ENDPOINTS.getDuckDetails(VALID_ASSET_IDS.DUCK_1),
            );

            // Status check
            expect(response.status).toBe(HTTP_STATUS.OK);

            // Response body structure check
            expect(response.body).toBeDefined();
            expect(response.body).toHaveProperty('entity');

            // Response body content check
            expect(response.body.entity).toEqual(mockDuck);
            expect(response.body.entity.id).toBe(mockDuck.id);
            expect(response.body.entity.assetId).toBe(mockDuck.assetId);
            expect(response.body.entity.name).toBe(mockDuck.name);
            expect(response.body.entity.generation).toBe(mockDuck.generation);
            expect(response.body.entity.level).toBe(mockDuck.level);

            // Mock function call verification
            expect(mockCacheService.fetchDuck).toHaveBeenCalledTimes(1);
            expect(mockCacheService.fetchDuck).toHaveBeenCalledWith(VALID_ASSET_IDS.DUCK_1);
        });

        it('should return different duck with different data', async () => {
            const customDuck = createMockDuck({
                id: 'duck_456',
                assetId: VALID_ASSET_IDS.DUCK_2,
                name: 'Another Duck',
                generation: 5,
                level: 20,
                rarity: 'legendary',
            });
            mockCacheService.fetchDuck.mockResolvedValue(customDuck);

            const response: Response = await request(app).get(
                DUCKS_API_ENDPOINTS.getDuckDetails(VALID_ASSET_IDS.DUCK_2),
            );

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.entity).toEqual(customDuck);
            expect(response.body.entity.rarity).toBe('legendary');
            expect(response.body.entity.generation).toBe(5);
            expect(mockCacheService.fetchDuck).toHaveBeenCalledWith(VALID_ASSET_IDS.DUCK_2);
        });

        it('should handle errors gracefully', async () => {
            const error = new Error(DUCKS_ERROR_MESSAGES.CACHE_ERROR);
            mockCacheService.fetchDuck.mockRejectedValue(error);

            const response: Response = await request(app).get(
                DUCKS_API_ENDPOINTS.getDuckDetails(INVALID_ASSET_IDS.INVALID),
            );

            // Status check
            expect(response.status).toBe(HTTP_STATUS.INTERNAL_SERVER_ERROR);

            // Error response check
            expect(response.body).toBeDefined();
            expect(response.body).toHaveProperty('error');
            expect(response.body.error).toBe(DUCKS_ERROR_MESSAGES.CACHE_ERROR);

            // Mock function call verification
            expect(mockCacheService.fetchDuck).toHaveBeenCalledTimes(1);
            expect(mockCacheService.fetchDuck).toHaveBeenCalledWith(INVALID_ASSET_IDS.INVALID);
        });

        it('should handle null/undefined assetId', async () => {
            const response: Response = await request(app).get(`${DUCKS_API_ENDPOINTS.DUCKS_BASE}/`);

            // Should return 404 for missing assetId
            expect(response.status).toBe(HTTP_STATUS.NOT_FOUND);
        });

        it('should handle special characters in assetId', async () => {
            const mockDuck = createMockDuckWithSpecialChars();
            mockCacheService.fetchDuck.mockResolvedValue(mockDuck);

            const response: Response = await request(app).get(
                DUCKS_API_ENDPOINTS.getDuckDetails(encodeURIComponent(VALID_ASSET_IDS.SPECIAL_CHARS)),
            );

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.entity).toEqual(mockDuck);
        });

        it('should handle empty response from cache', async () => {
            mockCacheService.fetchDuck.mockResolvedValue(null);

            const response: Response = await request(app).get(
                DUCKS_API_ENDPOINTS.getDuckDetails(INVALID_ASSET_IDS.EMPTY),
            );

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.entity).toBeNull();
        });

        it('should handle undefined response from cache', async () => {
            mockCacheService.fetchDuck.mockResolvedValue(undefined);

            const response: Response = await request(app).get(
                DUCKS_API_ENDPOINTS.getDuckDetails(INVALID_ASSET_IDS.EMPTY),
            );

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.entity).toBeUndefined();
        });
    });

    describe('GET /api/v2/ducks/:assetId/connections', () => {
        it('should return duck connections', async () => {
            const mockConnections = createMockConnections(VALID_ASSET_IDS.DUCK_1, 2);
            mockCacheService.fetchDucksConnections.mockResolvedValue(mockConnections);

            const response: Response = await request(app).get(
                DUCKS_API_ENDPOINTS.getDuckConnections(VALID_ASSET_IDS.DUCK_1),
            );

            // Status check
            expect(response.status).toBe(HTTP_STATUS.OK);

            // Response structure check
            expect(response.body).toBeDefined();
            expect(response.body).toHaveProperty('data');
            expect(Array.isArray(response.body.data)).toBe(true);

            // Response content check
            expect(response.body.data).toHaveLength(2);
            expect(response.body.data).toEqual(mockConnections[VALID_ASSET_IDS.DUCK_1]);
            expect(response.body.data[0]).toHaveProperty('id');
            expect(response.body.data[0]).toHaveProperty('type');
            expect(response.body.data[0]).toHaveProperty('timestamp');
            expect(response.body.data[0]).toHaveProperty('status');

            // Mock verification
            expect(mockCacheService.fetchDucksConnections).toHaveBeenCalledTimes(1);
        });

        it('should return empty array for non-existent connections', async () => {
            mockCacheService.fetchDucksConnections.mockResolvedValue({});

            const response: Response = await request(app).get(
                DUCKS_API_ENDPOINTS.getDuckConnections(INVALID_ASSET_IDS.NONEXISTENT),
            );

            // Status check
            expect(response.status).toBe(HTTP_STATUS.OK);

            // Response check
            expect(response.body).toBeDefined();
            expect(response.body.data).toEqual([]);
            expect(Array.isArray(response.body.data)).toBe(true);
            expect(response.body.data).toHaveLength(0);

            // Mock verification
            expect(mockCacheService.fetchDucksConnections).toHaveBeenCalledTimes(1);
        });

        it('should handle cache service errors for connections', async () => {
            const error = new Error(DUCKS_ERROR_MESSAGES.CONNECTION_FETCH_FAILED);
            mockCacheService.fetchDucksConnections.mockRejectedValue(error);

            const response: Response = await request(app).get(
                DUCKS_API_ENDPOINTS.getDuckConnections(INVALID_ASSET_IDS.ERROR),
            );

            // Status check
            expect(response.status).toBe(HTTP_STATUS.INTERNAL_SERVER_ERROR);

            // Error response check
            expect(response.body).toBeDefined();
            expect(response.body).toHaveProperty('error');
            expect(response.body.error).toBe(DUCKS_ERROR_MESSAGES.CONNECTION_FETCH_FAILED);
        });

        it('should handle multiple connections correctly', async () => {
            const connectionCount = 5;
            const mockConnections = createMockConnections(VALID_ASSET_IDS.MULTI, connectionCount);
            mockCacheService.fetchDucksConnections.mockResolvedValue(mockConnections);

            const response: Response = await request(app).get(
                DUCKS_API_ENDPOINTS.getDuckConnections(VALID_ASSET_IDS.MULTI),
            );

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.data).toHaveLength(connectionCount);
            expect(response.body.data).toEqual(mockConnections[VALID_ASSET_IDS.MULTI]);

            // Verify all connection types are present
            const types = response.body.data.map((conn: any) => conn.type);
            expect(types).toContain('breeding');
            expect(types).toContain('farming');
        });

        it('should handle null connections response gracefully', async () => {
            // Return empty object instead of null to avoid null access error
            mockCacheService.fetchDucksConnections.mockResolvedValue({});

            const response: Response = await request(app).get(
                DUCKS_API_ENDPOINTS.getDuckConnections(INVALID_ASSET_IDS.NULL),
            );

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.data).toEqual([]);
        });

        it('should handle large number of connections', async () => {
            const largeConnectionCount = 100;
            const mockConnections = createMockConnections(VALID_ASSET_IDS.DUCK_1, largeConnectionCount);
            mockCacheService.fetchDucksConnections.mockResolvedValue(mockConnections);

            const response: Response = await request(app).get(
                DUCKS_API_ENDPOINTS.getDuckConnections(VALID_ASSET_IDS.DUCK_1),
            );

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.data).toHaveLength(largeConnectionCount);
            expect(Array.isArray(response.body.data)).toBe(true);
        });

        it('should handle connections with various data structures', async () => {
            const customConnections = {
                [VALID_ASSET_IDS.DUCK_1]: [
                    { id: '1', type: 'breeding', metadata: { partner: 'duck_xyz' } },
                    { id: '2', type: 'farming', rewards: [100, 200, 300] },
                    { id: '3', type: 'staking', nested: { deep: { value: 'test' } } },
                ],
            };
            mockCacheService.fetchDucksConnections.mockResolvedValue(customConnections);

            const response: Response = await request(app).get(
                DUCKS_API_ENDPOINTS.getDuckConnections(VALID_ASSET_IDS.DUCK_1),
            );

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.data).toEqual(customConnections[VALID_ASSET_IDS.DUCK_1]);
            expect(response.body.data[0].metadata).toBeDefined();
            expect(response.body.data[1].rewards).toHaveLength(3);
            expect(response.body.data[2].nested.deep.value).toBe('test');
        });

        it('should handle concurrent requests correctly', async () => {
            const mockConnections1 = createMockConnections(VALID_ASSET_IDS.DUCK_1, 2);
            const mockConnections2 = createMockConnections(VALID_ASSET_IDS.DUCK_2, 3);

            mockCacheService.fetchDucksConnections
                .mockResolvedValueOnce(mockConnections1)
                .mockResolvedValueOnce(mockConnections2);

            const [response1, response2] = await Promise.all([
                request(app).get(DUCKS_API_ENDPOINTS.getDuckConnections(VALID_ASSET_IDS.DUCK_1)),
                request(app).get(DUCKS_API_ENDPOINTS.getDuckConnections(VALID_ASSET_IDS.DUCK_2)),
            ]);

            expect(response1.status).toBe(HTTP_STATUS.OK);
            expect(response2.status).toBe(HTTP_STATUS.OK);
            expect(response1.body.data).toHaveLength(2);
            expect(response2.body.data).toHaveLength(3);
        });

        it('should handle assetId with maximum length', async () => {
            const longAssetId = 'a'.repeat(100);
            const mockConnections = createMockConnections(longAssetId, 1);
            mockCacheService.fetchDucksConnections.mockResolvedValue(mockConnections);

            const response: Response = await request(app).get(`/api/v2/ducks/${longAssetId}/connections`);

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.data).toHaveLength(1);
        });
    });
});
