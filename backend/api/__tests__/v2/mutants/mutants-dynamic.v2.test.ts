/**
 * Mutants V2 API Tests - Dynamic Version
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
    fetchMutant: jest.fn(),
    fetchMutantsConnections: jest.fn(),
    fetchLockedOnAddressesMutants: jest.fn(),
}));

import { VALID_ADDRESS_IDS, createMockConnections } from '../constants';
import { MUTANTS_CONFIG } from '../shared/animalConfigs';
import { generateDetailsTests, generateLockedOnTests } from '../shared/animalTestGenerator';
import { buildAnimalConstants } from '../shared/testSetup';
import {
    createMockLockedMutants,
    createMockMutant,
    createMockMutantWithSpecialChars,
    INVALID_ASSET_IDS,
    MUTANTS_API_ENDPOINTS,
    MUTANTS_ERROR_MESSAGES,
    VALID_ASSET_IDS,
} from './mutants.constants';

// Build constants using helper - eliminates repetitive object mapping
const mutantsConstants = buildAnimalConstants({
    VALID_ASSET_IDS,
    INVALID_ASSET_IDS,
    VALID_ADDRESS_IDS,
    API_ENDPOINTS: MUTANTS_API_ENDPOINTS,
    ERROR_MESSAGES: MUTANTS_ERROR_MESSAGES,
    createMockEntity: createMockMutant,
    createMockEntityWithSpecialChars: createMockMutantWithSpecialChars,
    createMockConnections,
    createMockLockedEntities: createMockLockedMutants,
});

// Generate the test suites dynamically
describe('Mutants V2 Details API Tests (Dynamic)', generateDetailsTests(MUTANTS_CONFIG, mutantsConstants));
describe('Mutants V2 Locked-On API Tests (Dynamic)', generateLockedOnTests(MUTANTS_CONFIG, mutantsConstants));
