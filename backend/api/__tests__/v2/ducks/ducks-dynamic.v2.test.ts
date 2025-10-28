/**
 * Ducks V2 API Tests - Dynamic Version
 * Uses the shared test generator to eliminate code duplication
 */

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

import { VALID_ADDRESS_IDS, createMockConnections } from '../constants';
import { DUCKS_CONFIG } from '../shared/animalConfigs';
import { generateDetailsTests } from '../shared/animalTestGenerator';
import { buildAnimalConstants } from '../shared/testSetup';
import {
    createMockDuck,
    createMockDuckWithSpecialChars,
    createMockLockedDucks,
    DUCKS_API_ENDPOINTS,
    DUCKS_ERROR_MESSAGES,
    INVALID_ASSET_IDS,
    VALID_ASSET_IDS,
} from './ducks.constants';

// Build constants using helper - eliminates repetitive object mapping
const ducksConstants = buildAnimalConstants({
    VALID_ASSET_IDS,
    INVALID_ASSET_IDS,
    VALID_ADDRESS_IDS,
    API_ENDPOINTS: DUCKS_API_ENDPOINTS,
    ERROR_MESSAGES: DUCKS_ERROR_MESSAGES,
    createMockEntity: createMockDuck,
    createMockEntityWithSpecialChars: createMockDuckWithSpecialChars,
    createMockConnections,
    createMockLockedEntities: createMockLockedDucks,
});

// Generate the test suite dynamically
describe('Ducks V2 API Tests (Dynamic)', generateDetailsTests(DUCKS_CONFIG, ducksConstants));
