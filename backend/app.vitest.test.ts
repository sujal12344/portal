import { describe, it, expect, beforeAll } from 'vitest';
import { createApp } from './app';
import request from 'supertest';
import { Express } from 'express';

describe('Backend App Tests with Vitest', () => {
    let app: Express;

    beforeAll(() => {
        app = createApp();
    });

    it('should return 2 + 2 = 4', () => {
        expect(2 + 2).toBe(4);
    });

    it('should test external API with supertest', async () => {
        const res = await request('https://staging.wavesducks.com').get('/').set('Accept', 'application/json');

        expect(res.status).toBe(200);
    });

    it('should respond to root path with 200 OK', async () => {
        const response = await request(app).get('/');
        expect(response.status).toBe(200);
    });
});
