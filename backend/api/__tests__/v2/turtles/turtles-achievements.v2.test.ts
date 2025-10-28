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
        FIRST_TURTLE: {
            id: 'first_turtle',
            name: 'First Turtle Owner',
            description: 'Own your first turtle',
            reward: 100,
        },
        TURTLE_COLLECTOR: {
            id: 'turtle_collector',
            name: 'Turle Collector',
            description: 'Own 10 turles',
            reward: 500,
        },
        TURTLE_MASTER: {
            id: 'turtle_master',
            name: 'Turle Master',
            description: 'Own 100 turles',
            reward: 5000,
        },
        BREEDING_EXPERT: {
            id: 'breeding_expert',
            name: 'Breeding Expert',
            description: 'Successfully breed 50 turtles',
            reward: 2000,
        },
    },
}));

import express from 'express';
import request, { Response } from 'supertest';
import { HTTP_STATUS } from '../constants';
import { TURTLES_API_ENDPOINTS } from './turtles.constants';

describe('Turtles V2 Achievements API Tests', () => {
    let app: express.Application;

    beforeAll(async () => {
        // Import router AFTER mocks are set up
        const achievementRoutes = require('../../../../api/turles/v2/achievements').default;
        app = express();
        app.use(TURTLES_API_ENDPOINTS.TURTLES_BASE, achievementRoutes);
    });

    afterAll(async () => {
        // Clean up any resources
        jest.clearAllTimers();
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('GET /api/v2/turles/nft/achievement', () => {
        it('should return all achievement types', async () => {
            const response: Response = await request(app).get(TURTLES_API_ENDPOINTS.getAchievements());

            // Status check
            expect(response.status).toBe(HTTP_STATUS.OK);

            // Response structure check
            expect(response.body).toBeDefined();
            expect(typeof response.body).toBe('object');

            // Check for specific achievements
            expect(response.body).toHaveProperty('FIRST_TURTLE');
            expect(response.body).toHaveProperty('TURTLE_COLLECTOR');
            expect(response.body).toHaveProperty('TURTLE_MASTER');
            expect(response.body).toHaveProperty('BREEDING_EXPERT');

            // Verify achievement structure
            expect(response.body.FIRST_TURTLE).toHaveProperty('id');
            expect(response.body.FIRST_TURTLE).toHaveProperty('name');
            expect(response.body.FIRST_TURTLE).toHaveProperty('description');
            expect(response.body.FIRST_TURTLE).toHaveProperty('reward');

            // Verify achievement values
            expect(response.body.FIRST_TURTLE.id).toBe('FIRST_TURTLE');
            expect(response.body.FIRST_TURTLE.name).toBe('First Turle Owner');
            expect(response.body.FIRST_TURTLE.reward).toBe(100);
        });

        it('should return correct achievement data for TURTLE_COLLECTOR', async () => {
            const response: Response = await request(app).get(TURTLES_API_ENDPOINTS.getAchievements());

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.TURTLE_COLLECTOR.id).toBe('TURTLE_COLLECTOR');
            expect(response.body.TURTLE_COLLECTOR.name).toBe('Turle Collector');
            expect(response.body.TURTLE_COLLECTOR.description).toBe('Own 10 turles');
            expect(response.body.TURTLE_COLLECTOR.reward).toBe(500);
        });

        it('should return correct achievement data for TURTLE_MASTER', async () => {
            const response: Response = await request(app).get(TURTLES_API_ENDPOINTS.getAchievements());

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.TURTLE_MASTER.id).toBe('TURTLE_MASTER');
            expect(response.body.TURTLE_MASTER.name).toBe('Turle Master');
            expect(response.body.TURTLE_MASTER.reward).toBe(5000);
        });

        it('should return correct achievement data for BREEDING_EXPERT', async () => {
            const response: Response = await request(app).get(TURTLES_API_ENDPOINTS.getAchievements());

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.BREEDING_EXPERT.id).toBe('breeding_expert');
            expect(response.body.BREEDING_EXPERT.description).toBe('Successfully breed 50 turles');
            expect(response.body.BREEDING_EXPERT.reward).toBe(2000);
        });

        it('should return all 4 achievements', async () => {
            const response: Response = await request(app).get(TURTLES_API_ENDPOINTS.getAchievements());

            expect(response.status).toBe(HTTP_STATUS.OK);
            const achievementKeys = Object.keys(response.body);
            expect(achievementKeys).toHaveLength(4);
            expect(achievementKeys).toEqual(['FIRST_TURTLE', 'TURTLE_COLLECTOR', 'TURTLE_MASTER', 'BREEDING_EXPERT']);
        });

        it('should have consistent response structure across all achievements', async () => {
            const response: Response = await request(app).get(TURTLES_API_ENDPOINTS.getAchievements());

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

        it('should have rewards in ascending order from FIRST_TURTLE to TURTLE_MASTER', async () => {
            const response: Response = await request(app).get(TURTLES_API_ENDPOINTS.getAchievements());

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.body.FIRST_TURTLE.reward).toBeLessThan(response.body.TURTLE_COLLECTOR.reward);
            expect(response.body.TURTLE_COLLECTOR.reward).toBeLessThan(response.body.TURTLE_MASTER.reward);
        });
    });

    describe('GET /api/v2/turles/nft/achievement - Edge Cases', () => {
        it('should handle when ACHIEVEMENT_TYPES is empty', async () => {
            // Reset and mock empty ACHIEVEMENT_TYPES
            jest.resetModules();
            jest.mock('$shared/constants', () => ({
                ACHIEVEMENT_TYPES: {},
            }));

            const achievementRoutes = require('../../../../api/turles/v2/achievements').default;
            const testApp = express();
            testApp.use(TURTLES_API_ENDPOINTS.TURTLES_BASE, achievementRoutes);

            const response: Response = await request(testApp).get(TURTLES_API_ENDPOINTS.getAchievements());

            expect(response.status).toBe(HTTP_STATUS.NOT_FOUND);
        });

        it('should handle when ACHIEVEMENT_TYPES is null', async () => {
            // Reset and mock null ACHIEVEMENT_TYPES
            jest.resetModules();
            jest.mock('$shared/constants', () => ({
                ACHIEVEMENT_TYPES: null,
            }));

            const achievementRoutes = require('../../../../api/turles/v2/achievements').default;
            const testApp = express();
            testApp.use(TURTLES_API_ENDPOINTS.TURTLES_BASE, achievementRoutes);

            const response: Response = await request(testApp).get(TURTLES_API_ENDPOINTS.getAchievements());

            expect(response.status).toBe(HTTP_STATUS.NOT_FOUND);
        });

        it('should handle when ACHIEVEMENT_TYPES is undefined', async () => {
            // Reset and mock undefined ACHIEVEMENT_TYPES
            jest.resetModules();
            jest.mock('$shared/constants', () => ({}));

            const achievementRoutes = require('../../../../api/turles/v2/achievements').default;
            const testApp = express();
            testApp.use(TURTLES_API_ENDPOINTS.TURTLES_BASE, achievementRoutes);

            const response: Response = await request(testApp).get(TURTLES_API_ENDPOINTS.getAchievements());

            expect(response.status).toBe(HTTP_STATUS.NOT_FOUND);
        });
    });

    describe('GET /api/v2/turles/nft/achievement - Additional Cases', () => {
        it('should return JSON content type', async () => {
            const response: Response = await request(app).get(TURTLES_API_ENDPOINTS.getAchievements());

            expect(response.status).toBe(HTTP_STATUS.OK);
            expect(response.headers['content-type']).toMatch(/json/);
        });

        it('should handle concurrent requests correctly', async () => {
            const [response1, response2, response3] = await Promise.all([
                request(app).get(TURTLES_API_ENDPOINTS.getAchievements()),
                request(app).get(TURTLES_API_ENDPOINTS.getAchievements()),
                request(app).get(TURTLES_API_ENDPOINTS.getAchievements()),
            ]);

            expect(response1.status).toBe(HTTP_STATUS.OK);
            expect(response2.status).toBe(HTTP_STATUS.OK);
            expect(response3.status).toBe(HTTP_STATUS.OK);

            // All responses should be identical
            expect(response1.body).toEqual(response2.body);
            expect(response2.body).toEqual(response3.body);
        });

        it('should not modify ACHIEVEMENT_TYPES on repeated requests', async () => {
            const response1: Response = await request(app).get(TURTLES_API_ENDPOINTS.getAchievements());
            const firstBody = JSON.parse(JSON.stringify(response1.body));

            const response2: Response = await request(app).get(TURTLES_API_ENDPOINTS.getAchievements());
            const secondBody = JSON.parse(JSON.stringify(response2.body));

            expect(firstBody).toEqual(secondBody);
        });

        it('should have all achievements with positive rewards', async () => {
            const response: Response = await request(app).get(TURTLES_API_ENDPOINTS.getAchievements());

            expect(response.status).toBe(HTTP_STATUS.OK);
            Object.values(response.body).forEach((achievement: any) => {
                expect(achievement.reward).toBeGreaterThan(0);
            });
        });

        it('should have unique achievement IDs', async () => {
            const response: Response = await request(app).get(TURTLES_API_ENDPOINTS.getAchievements());

            expect(response.status).toBe(HTTP_STATUS.OK);
            const ids = Object.values(response.body).map((achievement: any) => achievement.id);
            const uniqueIds = new Set(ids);
            expect(uniqueIds.size).toBe(ids.length);
        });
    });
});
