/**
 * Canines V2 API Tests - Dynamic Version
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
    fetchCanine: jest.fn(),
    fetchCaninesConnections: jest.fn(),
    fetchLockedOnAddressesCanines: jest.fn(),
}));

import { VALID_ADDRESS_IDS, createMockConnections } from '../constants';
import { CANINES_CONFIG } from '../shared/animalConfigs';
import { generateDetailsTests, generateLockedOnTests } from '../shared/animalTestGenerator';
import { buildAnimalConstants } from '../shared/testSetup';
import {
    CANINES_API_ENDPOINTS,
    CANINES_ERROR_MESSAGES,
    createMockCanine,
    createMockCanineWithSpecialChars,
    createMockLockedCanines,
    INVALID_ASSET_IDS,
    VALID_ASSET_IDS,
} from './canines.constants';

// Build constants using helper - eliminates repetitive object mapping
const caninesConstants = buildAnimalConstants({
    VALID_ASSET_IDS,
    INVALID_ASSET_IDS,
    VALID_ADDRESS_IDS,
    API_ENDPOINTS: CANINES_API_ENDPOINTS,
    ERROR_MESSAGES: CANINES_ERROR_MESSAGES,
    createMockEntity: createMockCanine,
    createMockEntityWithSpecialChars: createMockCanineWithSpecialChars,
    createMockConnections,
    createMockLockedEntities: createMockLockedCanines,
});

// Generate the test suites dynamically
describe('Canines V2 Details API Tests (Dynamic)', generateDetailsTests(CANINES_CONFIG, caninesConstants));
describe('Canines V2 Locked-On API Tests (Dynamic)', generateLockedOnTests(CANINES_CONFIG, caninesConstants));
