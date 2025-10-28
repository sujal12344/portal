/**
 * Dynamic Animal Test Generator
 * Generates standardized test suites for all animal types (ducks, turtles, mutants, etc.)
 * Eliminates code duplication across animal test files
 */

import express from 'express';
import request, { Response } from 'supertest';
import { HTTP_STATUS } from '../constants';

export interface AnimalConfig {
    name: string; // 'Duck', 'Turtle', 'Mutant', etc.
    namePlural: string; // 'Ducks', 'Turtles', 'Mutants', etc.
    nameLower: string; // 'duck', 'turtle', 'mutant', etc.
    namePluralLower: string; // 'ducks', 'turtles', 'mutants', etc.
    apiBase: string; // '/api/v2/ducks', '/api/v2/turtles', etc.
    cacheServiceMethods: {
        fetch: string; // 'fetchDuck', 'fetchTurtle', etc.
        fetchConnections: string; // 'fetchDucksConnections', etc.
        fetchLockedOn: string; // 'fetchLockedOnAddressesDucks', etc.
    };
    routerPaths: {
        details: string; // '../../../../api/ducks/v2/details'
        many: string; // '../../../../api/ducks/v2/many'
        achievements: string; // '../../../../api/ducks/v2/achievements'
    };
    achievementTypes: {
        FIRST: string; // 'FIRST_DUCK', 'FIRST_TURTLE', etc.
        COLLECTOR: string; // 'DUCK_COLLECTOR', 'TURTLE_COLLECTOR', etc.
        MASTER: string; // 'DUCK_MASTER', 'TURTLE_MASTER', etc.
        BREEDING_EXPERT: string; // 'BREEDING_EXPERT'
    };
}

export interface AnimalConstants {
    VALID_ASSET_IDS: Record<string, string>;
    INVALID_ASSET_IDS: Record<string, string>;
    VALID_ADDRESS_IDS: Record<string, string>;
    API_ENDPOINTS: {
        BASE: string;
        getDetails: (assetId: string) => string;
        getConnections: (assetId: string) => string;
        getLockedOn: (addressId: string) => string;
        getAchievements: () => string;
    };
    ERROR_MESSAGES: Record<string, string>;
    createMockEntity: (overrides?: any) => any;
    createMockEntityWithSpecialChars: () => any;
    createMockConnections: (assetId: string, count?: number) => any;
    createMockLockedEntities: (count?: number) => any[];
}

/**
 * Setup mock configurations for an animal test suite
 */
export function setupAnimalMocks(config: AnimalConfig) {
    return {
        setupBasicMocks: () => {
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
        },

        setupCacheServiceMock: () => {
            const mockMethods: Record<string, jest.Mock> = {};
            mockMethods[config.cacheServiceMethods.fetch] = jest.fn();
            mockMethods[config.cacheServiceMethods.fetchConnections] = jest.fn();
            mockMethods[config.cacheServiceMethods.fetchLockedOn] = jest.fn();

            jest.mock('../../../../services/CacheService', () => mockMethods);
        },

        setupAchievementMocks: () => {
            const achievementTypes: Record<string, any> = {};
            achievementTypes[config.achievementTypes.FIRST] = {
                id: `first_${config.nameLower}`,
                name: `First ${config.name} Owner`,
                description: `Own your first ${config.nameLower}`,
                reward: 100,
            };
            achievementTypes[config.achievementTypes.COLLECTOR] = {
                id: `${config.nameLower}_collector`,
                name: `${config.name} Collector`,
                description: `Own 10 ${config.namePluralLower}`,
                reward: 500,
            };
            achievementTypes[config.achievementTypes.MASTER] = {
                id: `${config.nameLower}_master`,
                name: `${config.name} Master`,
                description: `Own 100 ${config.namePluralLower}`,
                reward: 5000,
            };
            achievementTypes[config.achievementTypes.BREEDING_EXPERT] = {
                id: 'breeding_expert',
                name: 'Breeding Expert',
                description: `Successfully breed 50 ${config.namePluralLower}`,
                reward: 2000,
            };

            jest.mock('$shared/constants', () => ({
                ACHIEVEMENT_TYPES: achievementTypes,
            }));
        },
    };
}

/**
 * Generate test suite for animal details endpoint (GET /:assetId)
 */
export function generateDetailsTests(config: AnimalConfig, constants: AnimalConstants) {
    return () => {
        let app: express.Application;
        const mockCacheService = require('../../../../services/CacheService');

        beforeAll(async () => {
            const router = require(config.routerPaths.details).default;
            app = express();
            app.use(config.apiBase, router);
        });

        afterAll(async () => {
            jest.clearAllTimers();
        });

        beforeEach(() => {
            jest.clearAllMocks();
        });

        describe(`GET ${config.apiBase}/:assetId`, () => {
            it(`should return ${config.nameLower} details for valid assetId`, async () => {
                const mockEntity = constants.createMockEntity();
                mockCacheService[config.cacheServiceMethods.fetch].mockResolvedValue(mockEntity);

                const response: Response = await request(app).get(
                    constants.API_ENDPOINTS.getDetails(constants.VALID_ASSET_IDS[`${config.name.toUpperCase()}_1`]),
                );

                expect(response.status).toBe(HTTP_STATUS.OK);
                expect(response.body).toBeDefined();
                expect(response.body).toHaveProperty('entity');
                expect(response.body.entity).toEqual(mockEntity);
                expect(mockCacheService[config.cacheServiceMethods.fetch]).toHaveBeenCalledTimes(1);
            });

            it('should return different data for different assetId', async () => {
                const customEntity = constants.createMockEntity({
                    id: `${config.nameLower}_456`,
                    assetId: constants.VALID_ASSET_IDS[`${config.name.toUpperCase()}_2`],
                    name: `Another ${config.name}`,
                    generation: 5,
                    level: 20,
                    rarity: 'legendary',
                });
                mockCacheService[config.cacheServiceMethods.fetch].mockResolvedValue(customEntity);

                const response: Response = await request(app).get(
                    constants.API_ENDPOINTS.getDetails(constants.VALID_ASSET_IDS[`${config.name.toUpperCase()}_2`]),
                );

                expect(response.status).toBe(HTTP_STATUS.OK);
                expect(response.body.entity).toEqual(customEntity);
                expect(response.body.entity.rarity).toBe('legendary');
            });

            it('should handle errors gracefully', async () => {
                const error = new Error(constants.ERROR_MESSAGES.CACHE_ERROR);
                mockCacheService[config.cacheServiceMethods.fetch].mockRejectedValue(error);

                const response: Response = await request(app).get(
                    constants.API_ENDPOINTS.getDetails(constants.INVALID_ASSET_IDS.INVALID),
                );

                expect(response.status).toBe(HTTP_STATUS.INTERNAL_SERVER_ERROR);
                expect(response.body).toHaveProperty('error');
            });

            it('should handle null/undefined assetId', async () => {
                const response: Response = await request(app).get(`${config.apiBase}/`);
                expect(response.status).toBe(HTTP_STATUS.NOT_FOUND);
            });

            it('should handle special characters in assetId', async () => {
                const mockEntity = constants.createMockEntityWithSpecialChars();
                mockCacheService[config.cacheServiceMethods.fetch].mockResolvedValue(mockEntity);

                const response: Response = await request(app).get(
                    constants.API_ENDPOINTS.getDetails(encodeURIComponent(constants.VALID_ASSET_IDS.SPECIAL_CHARS)),
                );

                expect(response.status).toBe(HTTP_STATUS.OK);
                expect(response.body.entity).toEqual(mockEntity);
            });
        });

        describe(`GET ${config.apiBase}/:assetId/connections`, () => {
            it(`should return connections for valid ${config.nameLower}`, async () => {
                const assetId = constants.VALID_ASSET_IDS[`${config.name.toUpperCase()}_1`];
                const mockConnections = constants.createMockConnections(assetId, 3);
                mockCacheService[config.cacheServiceMethods.fetchConnections].mockResolvedValue(mockConnections);

                const response: Response = await request(app).get(constants.API_ENDPOINTS.getConnections(assetId));

                expect(response.status).toBe(HTTP_STATUS.OK);
                expect(response.body).toBeDefined();
                expect(response.body).toHaveProperty('data');
                expect(Array.isArray(response.body.data)).toBe(true);
                expect(response.body.data.length).toBe(3);
            });

            it('should return empty connections when none exist', async () => {
                const assetId = constants.VALID_ASSET_IDS[`${config.name.toUpperCase()}_2`];
                mockCacheService[config.cacheServiceMethods.fetchConnections].mockResolvedValue({ [assetId]: [] });

                const response: Response = await request(app).get(constants.API_ENDPOINTS.getConnections(assetId));

                expect(response.status).toBe(HTTP_STATUS.OK);
                expect(response.body.data).toEqual([]);
            });

            it('should handle connection fetch errors', async () => {
                const error = new Error(constants.ERROR_MESSAGES.CACHE_ERROR);
                mockCacheService[config.cacheServiceMethods.fetchConnections].mockRejectedValue(error);

                const response: Response = await request(app).get(
                    constants.API_ENDPOINTS.getConnections(constants.INVALID_ASSET_IDS.INVALID),
                );

                expect(response.status).toBe(HTTP_STATUS.INTERNAL_SERVER_ERROR);
            });
        });
    };
}

/**
 * Generate test suite for locked-on endpoint (GET /locked-on/:addressId)
 */
export function generateLockedOnTests(config: AnimalConfig, constants: AnimalConstants) {
    return () => {
        let app: express.Application;
        const mockCacheService = require('../../../../services/CacheService');

        beforeAll(async () => {
            const router = require(config.routerPaths.many).default;
            app = express();
            app.use(config.apiBase, router);
        });

        afterAll(async () => {
            jest.clearAllTimers();
        });

        beforeEach(() => {
            jest.clearAllMocks();
        });

        describe(`GET ${config.apiBase}/locked-on/:addressId`, () => {
            it(`should return locked ${config.namePluralLower} for valid address`, async () => {
                const mockLockedEntities = constants.createMockLockedEntities(3);
                mockCacheService[config.cacheServiceMethods.fetchLockedOn].mockResolvedValue(mockLockedEntities);

                const response: Response = await request(app).get(
                    constants.API_ENDPOINTS.getLockedOn(constants.VALID_ADDRESS_IDS.ADDRESS_1),
                );

                expect(response.status).toBe(HTTP_STATUS.OK);
                expect(response.body).toBeDefined();
                expect(response.body).toHaveProperty('data');
                expect(Array.isArray(response.body.data)).toBe(true);
                expect(response.body.data.length).toBe(3);
            });

            it('should return empty array when no locked entities', async () => {
                mockCacheService[config.cacheServiceMethods.fetchLockedOn].mockResolvedValue([]);

                const response: Response = await request(app).get(
                    constants.API_ENDPOINTS.getLockedOn(constants.VALID_ADDRESS_IDS.EMPTY_ADDRESS),
                );

                expect(response.status).toBe(HTTP_STATUS.OK);
                expect(response.body.data).toEqual([]);
            });

            it('should handle errors gracefully', async () => {
                const error = new Error(constants.ERROR_MESSAGES.CACHE_ERROR);
                mockCacheService[config.cacheServiceMethods.fetchLockedOn].mockRejectedValue(error);

                const response: Response = await request(app).get(
                    constants.API_ENDPOINTS.getLockedOn('invalid_address'),
                );

                expect(response.status).toBe(HTTP_STATUS.INTERNAL_SERVER_ERROR);
            });
        });
    };
}

/**
 * Generate test suite for achievements endpoint (GET /nft/achievement)
 */
export function generateAchievementTests(config: AnimalConfig, constants: AnimalConstants) {
    return () => {
        let app: express.Application;

        beforeAll(async () => {
            const router = require(config.routerPaths.achievements).default;
            app = express();
            app.use(config.apiBase, router);
        });

        afterAll(async () => {
            jest.clearAllTimers();
        });

        describe(`GET ${config.apiBase}/nft/achievement`, () => {
            it('should return all achievement types', async () => {
                const response: Response = await request(app).get(constants.API_ENDPOINTS.getAchievements());

                expect(response.status).toBe(HTTP_STATUS.OK);
                expect(response.body).toBeDefined();
                expect(typeof response.body).toBe('object');
            });

            it(`should return correct achievement data for ${config.achievementTypes.COLLECTOR}`, async () => {
                const response: Response = await request(app).get(constants.API_ENDPOINTS.getAchievements());

                expect(response.status).toBe(HTTP_STATUS.OK);
                expect(response.body).toHaveProperty(config.achievementTypes.COLLECTOR);
                expect(response.body[config.achievementTypes.COLLECTOR]).toHaveProperty('id');
                expect(response.body[config.achievementTypes.COLLECTOR]).toHaveProperty('name');
                expect(response.body[config.achievementTypes.COLLECTOR]).toHaveProperty('reward');
            });

            it('should return all 4 achievements', async () => {
                const response: Response = await request(app).get(constants.API_ENDPOINTS.getAchievements());

                expect(response.status).toBe(HTTP_STATUS.OK);
                expect(Object.keys(response.body).length).toBe(4);
                expect(response.body).toHaveProperty(config.achievementTypes.FIRST);
                expect(response.body).toHaveProperty(config.achievementTypes.COLLECTOR);
                expect(response.body).toHaveProperty(config.achievementTypes.MASTER);
                expect(response.body).toHaveProperty(config.achievementTypes.BREEDING_EXPERT);
            });

            it('should have consistent response structure across all achievements', async () => {
                const response: Response = await request(app).get(constants.API_ENDPOINTS.getAchievements());

                expect(response.status).toBe(HTTP_STATUS.OK);
                Object.values(response.body).forEach((achievement: any) => {
                    expect(achievement).toHaveProperty('id');
                    expect(achievement).toHaveProperty('name');
                    expect(achievement).toHaveProperty('description');
                    expect(achievement).toHaveProperty('reward');
                    expect(typeof achievement.id).toBe('string');
                    expect(typeof achievement.name).toBe('string');
                    expect(typeof achievement.reward).toBe('number');
                });
            });
        });
    };
}
