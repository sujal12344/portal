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
        if (error && error.message === 'Duckling not found') {
            return res.status(404).json({ error: 'Duckling not found' });
        }
        if (error && error.message === 'Address not found') {
            return res.status(404).json({ error: 'Address not found' });
        }
        return res.status(500).json({ error: 'Internal server error' });
    }),
}));

// Mock services used by ducklingsRoutesV2
jest.mock('../../../../services/BabyDuckService', () => ({
    __esModule: true,
    default: {
        getUserNonceForFeed: jest.fn(),
    },
}));

jest.mock('../../../../services/DuckHuntService', () => ({
    __esModule: true,
    default: {
        getBaseUrl: jest.fn(),
    },
}));

jest.mock('../../../../services/DucklingsService', () => ({
    __esModule: true,
    default: {
        fetchDuckling: jest.fn(),
        fetchFaultyDuckling: jest.fn(),
    },
}));

jest.mock('axios');
jest.mock('@waves/ts-lib-crypto', () => ({
    privateKey: jest.fn(() => 'mock-private-key'),
    signBytes: jest.fn(() => 'mock-signature'),
    stringToBytes: jest.fn((s: string) => s),
}));

import express from 'express';
import request from 'supertest';
import {
    API_ENDPOINTS,
    INVALID_DUCKLING_IDS,
    VALID_ADDRESS_IDS,
    VALID_DUCKLING_IDS,
    createMockDuckling,
} from './ducklings.constants';

const babyDuckService = require('../../../../services/BabyDuckService').default;
const duckHuntService = require('../../../../services/DuckHuntService').default;
const ducklingsService = require('../../../../services/DucklingsService').default;
const mockedAxios = require('axios');

describe('Ducklings V2 API', () => {
    let app: express.Application;

    beforeAll(() => {
        // require the router and mount under the same base used in the real app
        const router = require('../../../../api/ducklings/ducklingsRoutesV2').default;
        app = express();
        app.use(API_ENDPOINTS.BASE, router);
        process.env.GAME_TRANSFER_SEED = 'mock-seed';
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('GET /:ducklingId', () => {
        it('returns duckling details for valid id', async () => {
            const mockDuckling = createMockDuckling(VALID_DUCKLING_IDS.DUCKLING_1);
            ducklingsService.fetchDuckling.mockResolvedValue(mockDuckling);

            const res = await request(app).get(API_ENDPOINTS.getDucklingDetails(VALID_DUCKLING_IDS.DUCKLING_1));

            expect(res.status).toBe(200);
            expect(res.body).toHaveProperty('entity');
            expect(res.body.entity).toEqual(mockDuckling);
            expect(ducklingsService.fetchDuckling).toHaveBeenCalledWith(VALID_DUCKLING_IDS.DUCKLING_1);
        });

        it('returns 404 for missing duckling', async () => {
            ducklingsService.fetchDuckling.mockRejectedValue(new Error('Duckling not found'));

            const res = await request(app).get(API_ENDPOINTS.getDucklingDetails(INVALID_DUCKLING_IDS.INVALID));

            expect(res.status).toBe(404);
            expect(res.body).toHaveProperty('error');
        });

        it('returns 500 on service error', async () => {
            ducklingsService.fetchDuckling.mockRejectedValue(new Error('DB down'));

            const res = await request(app).get(API_ENDPOINTS.getDucklingDetails(VALID_DUCKLING_IDS.DUCKLING_1));

            expect(res.status).toBe(500);
        });
    });

    describe('GET /faulty', () => {
        it('returns faulty duckling entity', async () => {
            const mockFaulty = createMockDuckling('faulty-1');
            ducklingsService.fetchFaultyDuckling.mockResolvedValue({ data: mockFaulty });

            const res = await request(app).get(API_ENDPOINTS.getFaulty());

            expect(res.status).toBe(200);
            expect(res.body).toHaveProperty('entity');
            expect(res.body.entity).toEqual(mockFaulty);
        });

        it('handles errors when fetching faulty duckling', async () => {
            ducklingsService.fetchFaultyDuckling.mockRejectedValue(new Error('No faulty'));

            const res = await request(app).get(API_ENDPOINTS.getFaulty());

            expect(res.status).toBe(500);
        });
    });

    describe('GET /feed/:address', () => {
        beforeEach(() => {
            duckHuntService.getBaseUrl.mockResolvedValue('https://mock-api');
        });

        it('returns feed signature data when maxToFeed > 0', async () => {
            mockedAxios.get.mockResolvedValue({ data: { limit: 3 } });
            babyDuckService.getUserNonceForFeed.mockResolvedValue(999);

            const res = await request(app).get(API_ENDPOINTS.getFeedLimit(VALID_ADDRESS_IDS.ADDRESS_1));

            expect(res.status).toBe(200);
            expect(res.body).toHaveProperty('userNonce');
            expect(res.body).toHaveProperty('signature');
            expect(res.body).toHaveProperty('maxToFeed');
            expect(res.body.maxToFeed).toBe(3);
            expect(babyDuckService.getUserNonceForFeed).toHaveBeenCalledWith(VALID_ADDRESS_IDS.ADDRESS_1);
        });

        it('returns nulls when maxToFeed <= 0', async () => {
            mockedAxios.get.mockResolvedValue({ data: { limit: 0 } });

            const res = await request(app).get(API_ENDPOINTS.getFeedLimit(VALID_ADDRESS_IDS.ADDRESS_1));

            expect(res.status).toBe(200);
            expect(res.body).toEqual({ userNonce: null, signature: null, maxToFeed: 0 });
        });

        it('returns 404 when duckhunt returns address error', async () => {
            mockedAxios.get.mockRejectedValue(new Error('Address not found'));

            const res = await request(app).get(API_ENDPOINTS.getFeedLimit('bad-address'));

            expect(res.status).toBe(404);
            expect(res.body).toHaveProperty('error');
        });

        it('returns 500 on network errors', async () => {
            mockedAxios.get.mockRejectedValue(new Error('Network error'));

            const res = await request(app).get(API_ENDPOINTS.getFeedLimit(VALID_ADDRESS_IDS.ADDRESS_1));

            expect(res.status).toBe(500);
        });
    });
});
