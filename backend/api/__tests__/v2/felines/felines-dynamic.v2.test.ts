/**
 * Felines V2 API Tests - Dynamic Version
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
    fetchFeline: jest.fn(),
    fetchFelinesConnections: jest.fn(),
    fetchLockedOnAddressesFelines: jest.fn(),
}));

import { VALID_ADDRESS_IDS, createMockConnections } from '../constants';
import { FELINES_CONFIG } from '../shared/animalConfigs';
import { generateDetailsTests, generateLockedOnTests } from '../shared/animalTestGenerator';
import { buildAnimalConstants } from '../shared/testSetup';
import {
    createMockFeline,
    createMockFelineWithSpecialChars,
    createMockLockedFelines,
    FELINES_API_ENDPOINTS,
    FELINES_ERROR_MESSAGES,
    INVALID_ASSET_IDS,
    VALID_ASSET_IDS,
} from './felines.constants';

// Build constants using helper - eliminates repetitive object mapping
const felinesConstants = buildAnimalConstants({
    VALID_ASSET_IDS,
    INVALID_ASSET_IDS,
    VALID_ADDRESS_IDS,
    API_ENDPOINTS: FELINES_API_ENDPOINTS,
    ERROR_MESSAGES: FELINES_ERROR_MESSAGES,
    createMockEntity: createMockFeline,
    createMockEntityWithSpecialChars: createMockFelineWithSpecialChars,
    createMockConnections,
    createMockLockedEntities: createMockLockedFelines,
});

// Generate the test suites dynamically
describe('Felines V2 Details API Tests (Dynamic)', generateDetailsTests(FELINES_CONFIG, felinesConstants));
describe('Felines V2 Locked-On API Tests (Dynamic)', generateLockedOnTests(FELINES_CONFIG, felinesConstants));
