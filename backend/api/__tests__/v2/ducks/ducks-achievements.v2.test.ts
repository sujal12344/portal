// Mock problematic imports BEFORE any other imports
jest.mock('$shared/utils/getEnv', () => ({
    getEnv: jest.fn(() => 'test'),
}));

jest.mock('$shared/utils/env', () => ({
    isDevEnv: jest.fn(() => false),
    isTestEnv: jest.fn(() => true),
    isProdEnv: jest.fn(() => false),
}));

jest.mock('$shared/constants', () => ({
    ACHIEVEMENT_TYPES: {
        FIRST_DUCK: {
            id: 'first_duck',
            name: 'First Duck Owner',
            description: 'Own your first duck',
            reward: 100,
        },
        DUCK_COLLECTOR: {
            id: 'duck_collector',
            name: 'Duck Collector',
            description: 'Own 10 ducks',
            reward: 500,
        },
        DUCK_MASTER: {
            id: 'duck_master',
            name: 'Duck Master',
            description: 'Own 100 ducks',
            reward: 5000,
        },
        BREEDING_EXPERT: {
            id: 'breeding_expert',
            name: 'Breeding Expert',
            description: 'Successfully breed 50 ducks',
            reward: 2000,
        },
    },
}));

import express from 'express';
import request, { Response } from 'supertest';
import { HTTP_STATUS } from '../constants';
import { DUCKS_API_ENDPOINTS } from './ducks.constants';

describe('Ducks V2 Achievements API Tests', () => {
    let app: express.Application;

    beforeAll(async () => {
        // Import router AFTER mocks are set up
        const achievementRoutes = require('../../../../api/ducks/v2/achievements').default;
        app = express();
        app.use(DUCKS_API_ENDPOINTS.DUCKS_BASE, achievementRoutes);
    });

    afterAll(async () => {
        // Clean up any resources
        jest.clearAllTimers();
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('GET /api/v2/ducks/nft/achievement', () => {
        it('should return all achievement types', async () => {
            const response: Response = await request(app).get(DUCKS_API_ENDPOINTS.getAchievements());

            // Status check
            expect(response.status).toBe(HTTP_STATUS.OK);

            // Response structure check
            expect(response.body).toBeDefined();
            expect(typeof response.body).toBe('object');

            // Check for specific achievements
            expect(response.body).toHaveProperty('FIRST_DUCK');
            expect(response.body).toHaveProperty('DUCK_COLLECTOR');
            expect(response.body).toHaveProperty('DUCK_MASTER');
            expect(response.body).toHaveProperty('BREEDING_EXPERT');

            // Verify achievement structure
            expect(response.body.FIRST_DUCK).toHaveProperty('id');
            expect(response.body.FIRST_DUCK).toHaveProperty('name');
            expect(response.body.FIRST_DUCK).toHaveProperty('description');
            expect(response.body.FIRST_DUCK).toHaveProperty('reward');

            // Verify achievement values
            expect(response.body.FIRST_DUCK.id).toBe('first_duck');
            expect(response.body.FIRST_DUCK.name).toBe('First Duck Owner');
            expect(response.body.FIRST_DUCK.reward).toBe(100);
        });

        it('should return correct achievement data for DUCK_COLLECTOR', async () => {
            const response: Response = await request(app).get(DUCKS_API_ENDPOINTS.getAchievements());

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.DUCK_COLLECTOR.id).toBe('duck_collector');
            expect(response.body.DUCK_COLLECTOR.name).toBe('Duck Collector');
            expect(response.body.DUCK_COLLECTOR.description).toBe('Own 10 ducks');
            expect(response.body.DUCK_COLLECTOR.reward).toBe(500);
        });

        it('should return correct achievement data for DUCK_MASTER', async () => {
            const response: Response = await request(app).get(DUCKS_API_ENDPOINTS.getAchievements());

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.DUCK_MASTER.id).toBe('duck_master');
            expect(response.body.DUCK_MASTER.name).toBe('Duck Master');
            expect(response.body.DUCK_MASTER.reward).toBe(5000);
        });

        it('should return correct achievement data for BREEDING_EXPERT', async () => {
            const response: Response = await request(app).get(DUCKS_API_ENDPOINTS.getAchievements());

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.BREEDING_EXPERT.id).toBe('breeding_expert');
            expect(response.body.BREEDING_EXPERT.description).toBe('Successfully breed 50 ducks');
            expect(response.body.BREEDING_EXPERT.reward).toBe(2000);
        });

        it('should return all 4 achievements', async () => {
            const response: Response = await request(app).get(DUCKS_API_ENDPOINTS.getAchievements());

            expect(response.status).toBe(HTTP_STATUS.OK);
            const achievementKeys = Object.keys(response.body);
            expect(achievementKeys).toHaveLength(4);
            expect(achievementKeys).toEqual(['FIRST_DUCK', 'DUCK_COLLECTOR', 'DUCK_MASTER', 'BREEDING_EXPERT']);
        });

        it('should have consistent response structure across all achievements', async () => {
            const response: Response = await request(app).get(DUCKS_API_ENDPOINTS.getAchievements());

            expect(response.status).toBe(HTTP_STATUS.OK);

            const requiredFields = ['id', 'name', 'description', 'reward'];
            Object.values(response.body).forEach((achievement: any) => {
                requiredFields.forEach((field) => {
                    expect(achievement).toHaveProperty(field);
                });
                expect(typeof achievement.id).toBe('string');
                expect(typeof achievement.name).toBe('string');
                expect(typeof achievement.description).toBe('string');
                expect(typeof achievement.reward).toBe('number');
            });
        });

        it('should have rewards in ascending order from FIRST_DUCK to DUCK_MASTER', async () => {
            const response: Response = await request(app).get(DUCKS_API_ENDPOINTS.getAchievements());

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.FIRST_DUCK.reward).toBeLessThan(response.body.DUCK_COLLECTOR.reward);
            expect(response.body.DUCK_COLLECTOR.reward).toBeLessThan(response.body.DUCK_MASTER.reward);
        });
    });

    describe('GET /api/v2/ducks/nft/achievement - Edge Cases', () => {
        it('should handle when ACHIEVEMENT_TYPES is empty', async () => {
            // Reset and mock empty ACHIEVEMENT_TYPES
            jest.resetModules();
            jest.mock('$shared/constants', () => ({
                ACHIEVEMENT_TYPES: {},
            }));

            const achievementRoutes = require('../../../../api/ducks/v2/achievements').default;
            const testApp = express();
            testApp.use(DUCKS_API_ENDPOINTS.DUCKS_BASE, achievementRoutes);

            const response: Response = await request(testApp).get(DUCKS_API_ENDPOINTS.getAchievements());

            expect(response.status).toBe(HTTP_STATUS.NOT_FOUND);
        });

        it('should handle when ACHIEVEMENT_TYPES is null', async () => {
            // Reset and mock null ACHIEVEMENT_TYPES
            jest.resetModules();
            jest.mock('$shared/constants', () => ({
                ACHIEVEMENT_TYPES: null,
            }));

            const achievementRoutes = require('../../../../api/ducks/v2/achievements').default;
            const testApp = express();
            testApp.use(DUCKS_API_ENDPOINTS.DUCKS_BASE, achievementRoutes);

            const response: Response = await request(testApp).get(DUCKS_API_ENDPOINTS.getAchievements());

            expect(response.status).toBe(HTTP_STATUS.NOT_FOUND);
        });

        it('should handle when ACHIEVEMENT_TYPES is undefined', async () => {
            // Reset and mock undefined ACHIEVEMENT_TYPES
            jest.resetModules();
            jest.mock('$shared/constants', () => ({}));

            const achievementRoutes = require('../../../../api/ducks/v2/achievements').default;
            const testApp = express();
            testApp.use(DUCKS_API_ENDPOINTS.DUCKS_BASE, achievementRoutes);

            const response: Response = await request(testApp).get(DUCKS_API_ENDPOINTS.getAchievements());

            expect(response.status).toBe(HTTP_STATUS.NOT_FOUND);
        });
    });

    describe('GET /api/v2/ducks/nft/achievement - Additional Cases', () => {
        it('should return JSON content type', async () => {
            const response: Response = await request(app).get(DUCKS_API_ENDPOINTS.getAchievements());

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.headers['content-type']).toMatch(/json/);
        });

        it('should handle concurrent requests correctly', async () => {
            const [response1, response2, response3] = await Promise.all([
                request(app).get(DUCKS_API_ENDPOINTS.getAchievements()),
                request(app).get(DUCKS_API_ENDPOINTS.getAchievements()),
                request(app).get(DUCKS_API_ENDPOINTS.getAchievements()),
            ]);

            expect(response1.status).toBe(HTTP_STATUS.OK);
            expect(response2.status).toBe(HTTP_STATUS.OK);
            expect(response3.status).toBe(HTTP_STATUS.OK);

            // All responses should be identical
            expect(response1.body).toEqual(response2.body);
            expect(response2.body).toEqual(response3.body);
        });

        it('should not modify ACHIEVEMENT_TYPES on repeated requests', async () => {
            const response1: Response = await request(app).get(DUCKS_API_ENDPOINTS.getAchievements());
            const firstBody = JSON.parse(JSON.stringify(response1.body));

            const response2: Response = await request(app).get(DUCKS_API_ENDPOINTS.getAchievements());
            const secondBody = JSON.parse(JSON.stringify(response2.body));

            expect(firstBody).toEqual(secondBody);
        });

        it('should have all achievements with positive rewards', async () => {
            const response: Response = await request(app).get(DUCKS_API_ENDPOINTS.getAchievements());

            expect(response.status).toBe(HTTP_STATUS.OK);
            Object.values(response.body).forEach((achievement: any) => {
                expect(achievement.reward).toBeGreaterThan(0);
            });
        });

        it('should have unique achievement IDs', async () => {
            const response: Response = await request(app).get(DUCKS_API_ENDPOINTS.getAchievements());

            expect(response.status).toBe(HTTP_STATUS.OK);
            const ids = Object.values(response.body).map((achievement: any) => achievement.id);
            const uniqueIds = new Set(ids);
            expect(uniqueIds.size).toBe(ids.length);
        });
    });
});
