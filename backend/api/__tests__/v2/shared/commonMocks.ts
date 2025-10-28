/**
 * Common Mock Setup
 * This file provides the standard mock setup that should be used in all animal test files
 *
 * IMPORTANT: These mocks MUST be called at the top of each test file, BEFORE any imports
 * Jest requires mocks to be set up before module imports
 *
 * Usage in test files:
 *
 * // At the very top of your test file (ducks-dynamic.v2.test.ts, turtles-dynamic.v2.test.ts, etc.)
 * jest.mock('$shared/utils/getEnv', () => ({ getEnv: jest.fn(() => 'test') }));
 * jest.mock('$shared/utils/env', () => ({
 *     isDevEnv: jest.fn(() => false),
 *     isTestEnv: jest.fn(() => true),
 *     isProdEnv: jest.fn(() => false),
 * }));
 * jest.mock('$shared/domain/exceptions', () => ({
 *     httpClientErrorHandler: jest.fn((err: any, res: any) => {
 *         res.status(500).json({ error: err.message });
 *     }),
 * }));
 * jest.mock('$shared/services/log', () => ({ logError: jest.fn() }));
 *
 * // Then mock your specific animal's cache service methods:
 * jest.mock('../../../../services/CacheService', () => ({
 *     fetchDuck: jest.fn(),
 *     fetchDucksConnections: jest.fn(),
 *     fetchLockedOnAddressesDucks: jest.fn(),
 * }));
 */

/**
 * NOTE: We CANNOT export these as functions and call them dynamically because:
 * 1. jest.mock() must be called at the top level (not inside functions)
 * 2. jest.mock() uses hoisting - it runs before ANY imports
 * 3. If we try to import this file and call a function, it's too late - imports already happened
 *
 * This file serves as DOCUMENTATION and a REFERENCE for the standard mock pattern.
 * Copy-paste these mocks to each test file - it's the only way that works with Jest.
 */

// This is just for reference - shows what cache methods each animal needs
export const ANIMAL_CACHE_METHODS = {
    ducks: ['fetchDuck', 'fetchDucksConnections', 'fetchLockedOnAddressesDucks'],
    turtles: ['fetchTurtle', 'fetchTurtlesConnections', 'fetchLockedOnAddressesTurtles'],
    mutants: ['fetchMutant', 'fetchMutantsConnections', 'fetchLockedOnAddressesMutants'],
    canines: ['fetchCanine', 'fetchCaninesConnections', 'fetchLockedOnAddressesCanines'],
    felines: ['fetchFeline', 'fetchFelinesConnections', 'fetchLockedOnAddressesFelines'],
    eagles: ['fetchEagle', 'fetchEaglesConnections', 'fetchLockedOnAddressesEagles'],
    ducklings: ['fetchDuckling', 'fetchDucklingsConnections', 'fetchLockedOnAddressesDucklings'],
} as const;

/**
 * Standard mock template - copy this to each animal test file
 * Replace {Animal}, {animal}, and {Animals} with your specific animal names
 */
export const MOCK_TEMPLATE = `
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

// Replace these with your animal-specific cache methods
jest.mock('../../../../services/CacheService', () => ({
    fetch{Animal}: jest.fn(),
    fetch{Animals}Connections: jest.fn(),
    fetchLockedOnAddresses{Animals}: jest.fn(),
}));
`;
