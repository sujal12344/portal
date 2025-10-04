import { createApp } from './app'; // Import createApp instead of startApp
import request from 'supertest';
import { Express } from 'express';
import { describe, it, expect, beforeAll } from 'vitest';

describe('Backend App Integration Tests', () => {
    let app: Express;

    describe('Simple Math Test', () => {
        it('should return 2 + 2 = 4', () => {
            expect(2 + 2).toBe(4);
        });
    });

    describe('Check staging.wavesducks.com', () => {
        it('should return 200 OK', async () => {
            const res = await request('https://staging.wavesducks.com').get('/').set('Accept', 'application/json');

            expect(res.status).toBe(200);
        });
    });

    beforeAll(() => {
        // Create app instance without starting server
        app = createApp();
    });

    describe('Basic Routes with Supertest', () => {
        it('should respond to root path with 200 OK', async () => {
            const response = await request(app).get('/');
            expect(response.status).toBe(200);
        });
    });
});
