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
    fetchLockedOnAddressesTurtles: jest.fn(),
}));

jest.mock('../../../../utils', () => ({
    parseSort: jest.fn(),
}));

import express from 'express';
import request, { Response } from 'supertest';
import { HTTP_STATUS } from '../constants';
import {
    createMockLockedTurtles,
    TURTLES_API_ENDPOINTS,
    TURTLES_ERROR_MESSAGES,
    SORT_OPTIONS,
    VALID_ADDRESS_IDS,
} from './turtles.constants';

describe('Turtles V2 Many API Tests', () => {
    let app: express.Application;
    const mockCacheService = require('../../../../services/CacheService');
    const mockUtils = require('../../../../utils');

    beforeAll(async () => {
        // Import router AFTER mocks are set up
        const manyTurtlesRouter = require('../../../../api/turtles/v2/many').default;
        app = express();
        app.use(TURTLES_API_ENDPOINTS.TURTLES_BASE, manyTurtlesRouter);
    });

    afterAll(async () => {
        // Clean up any resources
        jest.clearAllTimers();
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('GET /api/v2/turtles/locked-on/:addressId', () => {
        it('should return locked turtles for valid addressId', async () => {
            const mockLockedTurtles = createMockLockedTurtles(3);
            mockCacheService.fetchLockedOnAddressesTurtles.mockResolvedValue(mockLockedTurtles);
            mockUtils.parseSort.mockReturnValue(SORT_OPTIONS.GENERATION_DESC);

            const response: Response = await request(app).get(
                TURTLES_API_ENDPOINTS.getLockedTurtles(VALID_ADDRESS_IDS.ADDRESS_1),
            );

            // Status check
            expect(response.status).toBe(HTTP_STATUS.OK);

            // Response structure check
            expect(response.body).toBeDefined();
            expect(response.body).toHaveProperty('data');
            expect(Array.isArray(response.body.data)).toBe(true);

            // Response content check
            expect(response.body.data).toEqual(mockLockedTurtles);
            expect(response.body.data).toHaveLength(3);

            // Verify each turtle has required fields
            response.body.data.forEach((turtle: any) => {
                expect(turtle).toHaveProperty('id');
                expect(turtle).toHaveProperty('assetId');
                expect(turtle).toHaveProperty('name');
                expect(turtle).toHaveProperty('generation');
                expect(turtle).toHaveProperty('level');
                expect(turtle).toHaveProperty('lockedUntil');
            });

            // Mock verification
            expect(mockCacheService.fetchLockedOnAddressesTurtles).toHaveBeenCalledTimes(1);
            expect(mockCacheService.fetchLockedOnAddressesTurtles).toHaveBeenCalledWith(
                [VALID_ADDRESS_IDS.ADDRESS_1],
                { size: 2000000 },
                SORT_OPTIONS.GENERATION_DESC,
            );
            expect(mockUtils.parseSort).toHaveBeenCalledTimes(1);
        });

        it('should return empty array for address with no locked turtles', async () => {
            mockCacheService.fetchLockedOnAddressesTurtles.mockResolvedValue([]);
            mockUtils.parseSort.mockReturnValue(SORT_OPTIONS.LEVEL_ASC);

            const response: Response = await request(app).get(
                TURTLES_API_ENDPOINTS.getLockedTurtles(VALID_ADDRESS_IDS.EMPTY_ADDRESS),
            );

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.data).toEqual([]);
            expect(Array.isArray(response.body.data)).toBe(true);
            expect(response.body.data).toHaveLength(0);
        });

        it('should handle different sort options correctly', async () => {
            const mockLockedTurtles = createMockLockedTurtles(5);
            mockCacheService.fetchLockedOnAddressesTurtles.mockResolvedValue(mockLockedTurtles);
            mockUtils.parseSort.mockReturnValue(SORT_OPTIONS.NAME_ASC);

            const response: Response = await request(app).get(
                TURTLES_API_ENDPOINTS.getLockedTurtles(VALID_ADDRESS_IDS.ADDRESS_2),
            );

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.data).toHaveLength(5);
            expect(mockCacheService.fetchLockedOnAddressesTurtles).toHaveBeenCalledWith(
                [VALID_ADDRESS_IDS.ADDRESS_2],
                { size: 2000000 },
                SORT_OPTIONS.NAME_ASC,
            );
        });

        it('should handle large number of locked turtles', async () => {
            const largeCount = 100;
            const mockLockedTurtles = createMockLockedTurtles(largeCount);
            mockCacheService.fetchLockedOnAddressesTurtles.mockResolvedValue(mockLockedTurtles);
            mockUtils.parseSort.mockReturnValue(SORT_OPTIONS.GENERATION_ASC);

            const response: Response = await request(app).get(
                TURTLES_API_ENDPOINTS.getLockedTurtles(VALID_ADDRESS_IDS.ADDRESS_1),
            );

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.data).toHaveLength(largeCount);
            expect(response.body.data[0]).toHaveProperty('rarity');
        });

        it('should handle cache service errors', async () => {
            const error = new Error(TURTLES_ERROR_MESSAGES.LOCKED_TURTLES_FETCH_FAILED);
            mockCacheService.fetchLockedOnAddressesTurtles.mockRejectedValue(error);
            mockUtils.parseSort.mockReturnValue({});

            const response: Response = await request(app).get(
                TURTLES_API_ENDPOINTS.getLockedTurtles(VALID_ADDRESS_IDS.ADDRESS_1),
            );

            expect(response.status).toBe(HTTP_STATUS.INTERNAL_SERVER_ERROR);
            expect(response.body).toHaveProperty('error');
            expect(response.body.error).toBe(TURTLES_ERROR_MESSAGES.LOCKED_TURTLES_FETCH_FAILED);
        });

        it('should pass correct size parameter to cache service', async () => {
            mockCacheService.fetchLockedOnAddressesTurtles.mockResolvedValue([]);
            mockUtils.parseSort.mockReturnValue({});

            await request(app).get(TURTLES_API_ENDPOINTS.getLockedTurtles(VALID_ADDRESS_IDS.ADDRESS_1));

            // Verify size is 2,000,000
            expect(mockCacheService.fetchLockedOnAddressesTurtles).toHaveBeenCalledWith(
                expect.any(Array),
                { size: 2000000 },
                expect.any(Object),
            );
        });

        it('should handle null response from cache', async () => {
            mockCacheService.fetchLockedOnAddressesTurtles.mockResolvedValue(null);
            mockUtils.parseSort.mockReturnValue({});

            const response: Response = await request(app).get(
                TURTLES_API_ENDPOINTS.getLockedTurtles(VALID_ADDRESS_IDS.ADDRESS_1),
            );

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.data).toBeNull();
        });

        it('should handle turtles with different rarities', async () => {
            const mixedRarityTurtles = [
                ...createMockLockedTurtles(2),
                {
                    id: 'rare_turtle',
                    assetId: 'rare_asset',
                    name: 'Rare Turtle',
                    generation: 10,
                    level: 50,
                    lockedUntil: Date.now() + 86400000,
                    rarity: 'legendary',
                },
            ];
            mockCacheService.fetchLockedOnAddressesTurtles.mockResolvedValue(mixedRarityTurtles);
            mockUtils.parseSort.mockReturnValue({});

            const response: Response = await request(app).get(
                TURTLES_API_ENDPOINTS.getLockedTurtles(VALID_ADDRESS_IDS.ADDRESS_1),
            );

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.data).toHaveLength(3);
            const rarities = response.body.data.map((turtle: any) => turtle.rarity);
            expect(rarities).toContain('legendary');
        });

        it('should handle special characters in addressId', async () => {
            const specialAddress = '3P@Special#Address$';
            mockCacheService.fetchLockedOnAddressesTurtles.mockResolvedValue([]);
            mockUtils.parseSort.mockReturnValue({});

            const response: Response = await request(app).get(
                `/api/v2/turtles/locked-on/${encodeURIComponent(specialAddress)}`,
            );

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(mockCacheService.fetchLockedOnAddressesTurtles).toHaveBeenCalledWith(
                [specialAddress],
                expect.any(Object),
                expect.any(Object),
            );
        });

        it('should handle concurrent requests for different addresses', async () => {
            const turtles1 = createMockLockedTurtles(2);
            const turtles2 = createMockLockedTurtles(3);

            mockCacheService.fetchLockedOnAddressesTurtles
                .mockResolvedValueOnce(turtles1)
                .mockResolvedValueOnce(turtles2);
            mockUtils.parseSort.mockReturnValue({});

            const [response1, response2] = await Promise.all([
                request(app).get(TURTLES_API_ENDPOINTS.getLockedTurtles(VALID_ADDRESS_IDS.ADDRESS_1)),
                request(app).get(TURTLES_API_ENDPOINTS.getLockedTurtles(VALID_ADDRESS_IDS.ADDRESS_2)),
            ]);

            expect(response1.status).toBe(HTTP_STATUS.OK);
            expect(response2.status).toBe(HTTP_STATUS.OK);
            expect(response1.body.data).toHaveLength(2);
            expect(response2.body.data).toHaveLength(3);
        });

        it('should handle addressId with maximum length', async () => {
            const longAddress = '3P' + 'a'.repeat(50);
            mockCacheService.fetchLockedOnAddressesTurtles.mockResolvedValue([]);
            mockUtils.parseSort.mockReturnValue({});

            const response: Response = await request(app).get(`/api/v2/turtles/locked-on/${longAddress}`);

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(mockCacheService.fetchLockedOnAddressesTurtles).toHaveBeenCalledWith(
                [longAddress],
                expect.any(Object),
                expect.any(Object),
            );
        });

        it('should handle timeout errors gracefully', async () => {
            const timeoutError = new Error('Request timeout');
            mockCacheService.fetchLockedOnAddressesTurtles.mockRejectedValue(timeoutError);
            mockUtils.parseSort.mockReturnValue({});

            const response: Response = await request(app).get(
                TURTLES_API_ENDPOINTS.getLockedTurtles(VALID_ADDRESS_IDS.ADDRESS_1),
            );

            expect(response.status).toBe(HTTP_STATUS.INTERNAL_SERVER_ERROR);
            expect(response.body.error).toBe('Request timeout');
        });

        it('should return locked turtles sorted by different fields', async () => {
            const sortedTurtles = createMockLockedTurtles(5);
            mockCacheService.fetchLockedOnAddressesTurtles.mockResolvedValue(sortedTurtles);
            mockUtils.parseSort.mockReturnValue(SORT_OPTIONS.LEVEL_DESC);

            const response: Response = await request(app).get(
                TURTLES_API_ENDPOINTS.getLockedTurtles(VALID_ADDRESS_IDS.ADDRESS_1),
            );

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(mockCacheService.fetchLockedOnAddressesTurtles).toHaveBeenCalledWith(
                expect.any(Array),
                expect.any(Object),
                SORT_OPTIONS.LEVEL_DESC,
            );
        });
    });
});
