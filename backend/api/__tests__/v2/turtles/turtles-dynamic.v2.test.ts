/**
 * Turtles V2 API Tests - Dynamic Version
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
    fetchTurtle: jest.fn(),
    fetchTurtlesConnections: jest.fn(),
    fetchLockedOnAddressesTurtles: jest.fn(),
}));

import { VALID_ADDRESS_IDS, createMockConnections } from '../constants';
import { generateDetailsTests, generateLockedOnTests } from '../shared/animalTestGenerator';
import { TURTLES_CONFIG } from '../shared/animalConfigs';
import { buildAnimalConstants } from '../shared/testSetup';
import {
    createMockLockedTurtles,
    createMockTurtle,
    createMockTurtleWithSpecialChars,
    INVALID_ASSET_IDS,
    TURTLES_API_ENDPOINTS,
    TURTLES_ERROR_MESSAGES,
    VALID_ASSET_IDS,
} from './turtles.constants';

// Build constants using helper - eliminates repetitive object mapping
const turtlesConstants = buildAnimalConstants({
    VALID_ASSET_IDS,
    INVALID_ASSET_IDS,
    VALID_ADDRESS_IDS,
    API_ENDPOINTS: TURTLES_API_ENDPOINTS,
    ERROR_MESSAGES: TURTLES_ERROR_MESSAGES,
    createMockEntity: createMockTurtle,
    createMockEntityWithSpecialChars: createMockTurtleWithSpecialChars,
    createMockConnections,
    createMockLockedEntities: createMockLockedTurtles,
});

// Generate the test suites dynamically
describe('Turtles V2 Details API Tests (Dynamic)', generateDetailsTests(TURTLES_CONFIG, turtlesConstants));
describe('Turtles V2 Locked-On API Tests (Dynamic)', generateLockedOnTests(TURTLES_CONFIG, turtlesConstants));
