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
    fetchLockedOnAddressesDucks: jest.fn(),
}));

jest.mock('../../../../utils', () => ({
    parseSort: jest.fn(),
}));

import express from 'express';
import request, { Response } from 'supertest';
import { HTTP_STATUS } from '../constants';
import {
    createMockLockedDucks,
    DUCKS_API_ENDPOINTS,
    DUCKS_ERROR_MESSAGES,
    SORT_OPTIONS,
    VALID_ADDRESS_IDS,
} from './ducks.constants';

describe('Ducks V2 Many API Tests', () => {
    let app: express.Application;
    const mockCacheService = require('../../../../services/CacheService');
    const mockUtils = require('../../../../utils');

    beforeAll(async () => {
        // Import router AFTER mocks are set up
        const manyDucksRouter = require('../../../../api/ducks/v2/many').default;
        app = express();
        app.use(DUCKS_API_ENDPOINTS.DUCKS_BASE, manyDucksRouter);
    });

    afterAll(async () => {
        // Clean up any resources
        jest.clearAllTimers();
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('GET /api/v2/ducks/locked-on/:addressId', () => {
        it('should return locked ducks for valid addressId', async () => {
            const mockLockedDucks = createMockLockedDucks(3);
            mockCacheService.fetchLockedOnAddressesDucks.mockResolvedValue(mockLockedDucks);
            mockUtils.parseSort.mockReturnValue(SORT_OPTIONS.GENERATION_DESC);

            const response: Response = await request(app).get(
                DUCKS_API_ENDPOINTS.getLockedDucks(VALID_ADDRESS_IDS.ADDRESS_1),
            );

            // Status check
            expect(response.status).toBe(HTTP_STATUS.OK);

            // Response structure check
            expect(response.body).toBeDefined();
            expect(response.body).toHaveProperty('data');
            expect(Array.isArray(response.body.data)).toBe(true);

            // Response content check
            expect(response.body.data).toEqual(mockLockedDucks);
            expect(response.body.data).toHaveLength(3);

            // Verify each duck has required fields
            response.body.data.forEach((duck: any) => {
                expect(duck).toHaveProperty('id');
                expect(duck).toHaveProperty('assetId');
                expect(duck).toHaveProperty('name');
                expect(duck).toHaveProperty('generation');
                expect(duck).toHaveProperty('level');
                expect(duck).toHaveProperty('lockedUntil');
            });

            // Mock verification
            expect(mockCacheService.fetchLockedOnAddressesDucks).toHaveBeenCalledTimes(1);
            expect(mockCacheService.fetchLockedOnAddressesDucks).toHaveBeenCalledWith(
                [VALID_ADDRESS_IDS.ADDRESS_1],
                { size: 2000000 },
                SORT_OPTIONS.GENERATION_DESC,
            );
            expect(mockUtils.parseSort).toHaveBeenCalledTimes(1);
        });

        it('should return empty array for address with no locked ducks', async () => {
            mockCacheService.fetchLockedOnAddressesDucks.mockResolvedValue([]);
            mockUtils.parseSort.mockReturnValue(SORT_OPTIONS.LEVEL_ASC);

            const response: Response = await request(app).get(
                DUCKS_API_ENDPOINTS.getLockedDucks(VALID_ADDRESS_IDS.EMPTY_ADDRESS),
            );

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.data).toEqual([]);
            expect(Array.isArray(response.body.data)).toBe(true);
            expect(response.body.data).toHaveLength(0);
        });

        it('should handle different sort options correctly', async () => {
            const mockLockedDucks = createMockLockedDucks(5);
            mockCacheService.fetchLockedOnAddressesDucks.mockResolvedValue(mockLockedDucks);
            mockUtils.parseSort.mockReturnValue(SORT_OPTIONS.NAME_ASC);

            const response: Response = await request(app).get(
                DUCKS_API_ENDPOINTS.getLockedDucks(VALID_ADDRESS_IDS.ADDRESS_2),
            );

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.data).toHaveLength(5);
            expect(mockCacheService.fetchLockedOnAddressesDucks).toHaveBeenCalledWith(
                [VALID_ADDRESS_IDS.ADDRESS_2],
                { size: 2000000 },
                SORT_OPTIONS.NAME_ASC,
            );
        });

        it('should handle large number of locked ducks', async () => {
            const largeCount = 100;
            const mockLockedDucks = createMockLockedDucks(largeCount);
            mockCacheService.fetchLockedOnAddressesDucks.mockResolvedValue(mockLockedDucks);
            mockUtils.parseSort.mockReturnValue(SORT_OPTIONS.GENERATION_ASC);

            const response: Response = await request(app).get(
                DUCKS_API_ENDPOINTS.getLockedDucks(VALID_ADDRESS_IDS.ADDRESS_1),
            );

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.data).toHaveLength(largeCount);
            expect(response.body.data[0]).toHaveProperty('rarity');
        });

        it('should handle cache service errors', async () => {
            const error = new Error(DUCKS_ERROR_MESSAGES.LOCKED_DUCKS_FETCH_FAILED);
            mockCacheService.fetchLockedOnAddressesDucks.mockRejectedValue(error);
            mockUtils.parseSort.mockReturnValue({});

            const response: Response = await request(app).get(
                DUCKS_API_ENDPOINTS.getLockedDucks(VALID_ADDRESS_IDS.ADDRESS_1),
            );

            expect(response.status).toBe(HTTP_STATUS.INTERNAL_SERVER_ERROR);
            expect(response.body).toHaveProperty('error');
            expect(response.body.error).toBe(DUCKS_ERROR_MESSAGES.LOCKED_DUCKS_FETCH_FAILED);
        });

        it('should pass correct size parameter to cache service', async () => {
            mockCacheService.fetchLockedOnAddressesDucks.mockResolvedValue([]);
            mockUtils.parseSort.mockReturnValue({});

            await request(app).get(DUCKS_API_ENDPOINTS.getLockedDucks(VALID_ADDRESS_IDS.ADDRESS_1));

            // Verify size is 2,000,000
            expect(mockCacheService.fetchLockedOnAddressesDucks).toHaveBeenCalledWith(
                expect.any(Array),
                { size: 2000000 },
                expect.any(Object),
            );
        });

        it('should handle null response from cache', async () => {
            mockCacheService.fetchLockedOnAddressesDucks.mockResolvedValue(null);
            mockUtils.parseSort.mockReturnValue({});

            const response: Response = await request(app).get(
                DUCKS_API_ENDPOINTS.getLockedDucks(VALID_ADDRESS_IDS.ADDRESS_1),
            );

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.data).toBeNull();
        });

        it('should handle ducks with different rarities', async () => {
            const mixedRarityDucks = [
                ...createMockLockedDucks(2),
                {
                    id: 'rare_duck',
                    assetId: 'rare_asset',
                    name: 'Rare Duck',
                    generation: 10,
                    level: 50,
                    lockedUntil: Date.now() + 86400000,
                    rarity: 'legendary',
                },
            ];
            mockCacheService.fetchLockedOnAddressesDucks.mockResolvedValue(mixedRarityDucks);
            mockUtils.parseSort.mockReturnValue({});

            const response: Response = await request(app).get(
                DUCKS_API_ENDPOINTS.getLockedDucks(VALID_ADDRESS_IDS.ADDRESS_1),
            );

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.data).toHaveLength(3);
            const rarities = response.body.data.map((duck: any) => duck.rarity);
            expect(rarities).toContain('legendary');
        });

        it('should handle special characters in addressId', async () => {
            const specialAddress = '3P@Special#Address$';
            mockCacheService.fetchLockedOnAddressesDucks.mockResolvedValue([]);
            mockUtils.parseSort.mockReturnValue({});

            const response: Response = await request(app).get(
                `/api/v2/ducks/locked-on/${encodeURIComponent(specialAddress)}`,
            );

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(mockCacheService.fetchLockedOnAddressesDucks).toHaveBeenCalledWith(
                [specialAddress],
                expect.any(Object),
                expect.any(Object),
            );
        });

        it('should handle concurrent requests for different addresses', async () => {
            const ducks1 = createMockLockedDucks(2);
            const ducks2 = createMockLockedDucks(3);

            mockCacheService.fetchLockedOnAddressesDucks.mockResolvedValueOnce(ducks1).mockResolvedValueOnce(ducks2);
            mockUtils.parseSort.mockReturnValue({});

            const [response1, response2] = await Promise.all([
                request(app).get(DUCKS_API_ENDPOINTS.getLockedDucks(VALID_ADDRESS_IDS.ADDRESS_1)),
                request(app).get(DUCKS_API_ENDPOINTS.getLockedDucks(VALID_ADDRESS_IDS.ADDRESS_2)),
            ]);

            expect(response1.status).toBe(HTTP_STATUS.OK);
            expect(response2.status).toBe(HTTP_STATUS.OK);
            expect(response1.body.data).toHaveLength(2);
            expect(response2.body.data).toHaveLength(3);
        });

        it('should handle addressId with maximum length', async () => {
            const longAddress = '3P' + 'a'.repeat(50);
            mockCacheService.fetchLockedOnAddressesDucks.mockResolvedValue([]);
            mockUtils.parseSort.mockReturnValue({});

            const response: Response = await request(app).get(`/api/v2/ducks/locked-on/${longAddress}`);

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(mockCacheService.fetchLockedOnAddressesDucks).toHaveBeenCalledWith(
                [longAddress],
                expect.any(Object),
                expect.any(Object),
            );
        });

        it('should handle timeout errors gracefully', async () => {
            const timeoutError = new Error('Request timeout');
            mockCacheService.fetchLockedOnAddressesDucks.mockRejectedValue(timeoutError);
            mockUtils.parseSort.mockReturnValue({});

            const response: Response = await request(app).get(
                DUCKS_API_ENDPOINTS.getLockedDucks(VALID_ADDRESS_IDS.ADDRESS_1),
            );

            expect(response.status).toBe(HTTP_STATUS.INTERNAL_SERVER_ERROR);
            expect(response.body.error).toBe('Request timeout');
        });

        it('should return locked ducks sorted by different fields', async () => {
            const sortedDucks = createMockLockedDucks(5);
            mockCacheService.fetchLockedOnAddressesDucks.mockResolvedValue(sortedDucks);
            mockUtils.parseSort.mockReturnValue(SORT_OPTIONS.LEVEL_DESC);

            const response: Response = await request(app).get(
                DUCKS_API_ENDPOINTS.getLockedDucks(VALID_ADDRESS_IDS.ADDRESS_1),
            );

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(mockCacheService.fetchLockedOnAddressesDucks).toHaveBeenCalledWith(
                expect.any(Array),
                expect.any(Object),
                SORT_OPTIONS.LEVEL_DESC,
            );
        });
    });
});
