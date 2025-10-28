/**
 * Eagles V2 API Tests - Dynamic Version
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
    fetchEagle: jest.fn(),
    fetchEaglesConnections: jest.fn(),
    fetchLockedOnAddressesEagles: jest.fn(),
}));

import { VALID_ADDRESS_IDS, createMockConnections } from '../constants';
import { EAGLES_CONFIG } from '../shared/animalConfigs';
import { generateDetailsTests, generateLockedOnTests } from '../shared/animalTestGenerator';
import { buildAnimalConstants } from '../shared/testSetup';
import {
    createMockEagle,
    createMockEagleWithSpecialChars,
    createMockLockedEagles,
    EAGLES_API_ENDPOINTS,
    EAGLES_ERROR_MESSAGES,
    INVALID_ASSET_IDS,
    VALID_ASSET_IDS,
} from './eagles.constants';

// Build constants using helper - eliminates repetitive object mapping
const eaglesConstants = buildAnimalConstants({
    VALID_ASSET_IDS,
    INVALID_ASSET_IDS,
    VALID_ADDRESS_IDS,
    API_ENDPOINTS: EAGLES_API_ENDPOINTS,
    ERROR_MESSAGES: EAGLES_ERROR_MESSAGES,
    createMockEntity: createMockEagle,
    createMockEntityWithSpecialChars: createMockEagleWithSpecialChars,
    createMockConnections,
    createMockLockedEntities: createMockLockedEagles,
});

// Generate the test suites dynamically
describe('Eagles V2 Details API Tests (Dynamic)', generateDetailsTests(EAGLES_CONFIG, eaglesConstants));
describe('Eagles V2 Locked-On API Tests (Dynamic)', generateLockedOnTests(EAGLES_CONFIG, eaglesConstants));
