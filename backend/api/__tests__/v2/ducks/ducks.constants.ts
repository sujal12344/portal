/**
 * Ducks API Test Constants and Fixtures
 * Duck-specific test data for V2 API tests
 */

import { HTTP_STATUS } from '../constants';

// Valid Asset IDs for testing
export const VALID_ASSET_IDS = {
    DUCK_1: '9d1FnL59nEUzRurmtZSrz1bSdviRHu7rrj78adDwGtLs',
    DUCK_2: 'ocn33YU8jJWtmya9HQwcBddLMwpaSiGV7w8xuj89taK',
    SPECIAL_CHARS: 'special@#$%',
    MULTI: 'multi_duck',
} as const;

// Invalid Asset IDs for error testing
export const INVALID_ASSET_IDS = {
    INVALID: 'invalid_id',
    EMPTY: 'empty_id',
    NONEXISTENT: 'nonexistent',
    ERROR: 'error_id',
    NULL: 'null_id',
} as const;

// Valid Address IDs for testing
export const VALID_ADDRESS_IDS = {
    ADDRESS_1: '3PCC2xVBbk8QgQwtjEeJxKQQBfPWX4jKmhL',
    ADDRESS_2: '3P8ejTkfRpz9WqCwCuihesNXU5k3JwqhFXH',
    EMPTY_ADDRESS: '3PEmptyAddressNoLockedDucks123456789',
} as const;

// Mock Duck Entities
export const createMockDuck = (overrides: any = {}) => ({
    id: 'duck_123',
    assetId: VALID_ASSET_IDS.DUCK_1,
    name: 'Test Duck',
    generation: 1,
    level: 5,
    rarity: 'common',
    attributes: {
        strength: 10,
        speed: 8,
        intelligence: 7,
    },
    ...overrides,
});

export const createMockDuckWithSpecialChars = () => ({
    id: 'duck_special',
    assetId: VALID_ASSET_IDS.SPECIAL_CHARS,
    name: 'Special Duck',
    generation: 1,
    level: 1,
});

// Mock Connections
export const createMockConnections = (assetId: string, count: number = 2) => {
    const connectionTypes = ['breeding', 'farming', 'racing', 'staking', 'trading', 'battling'];
    const connections = [];

    for (let i = 0; i < count; i++) {
        connections.push({
            id: `conn${i + 1}`,
            type: connectionTypes[i % connectionTypes.length],
            timestamp: Date.now() - i * 1000,
            status: 'active',
        });
    }

    return {
        [assetId]: connections,
    };
};

// Mock Locked Ducks (for locked-on endpoint)
export const createMockLockedDucks = (count: number = 3) => {
    const ducks = [];
    for (let i = 0; i < count; i++) {
        ducks.push({
            id: `locked_duck_${i + 1}`,
            assetId: `asset_${i + 1}`,
            name: `Locked Duck ${i + 1}`,
            generation: Math.floor(Math.random() * 10) + 1,
            level: Math.floor(Math.random() * 20) + 1,
            lockedUntil: Date.now() + 86400000 * (i + 1), // locked for i+1 days
            rarity: ['common', 'rare', 'epic', 'legendary'][i % 4],
        });
    }
    return ducks;
};

// Error Messages
export const DUCKS_ERROR_MESSAGES = {
    CACHE_ERROR: 'Cache error',
    CONNECTION_FETCH_FAILED: 'Connection fetch failed',
    DUCK_NOT_FOUND: 'Duck not found',
    INVALID_ASSET_ID: 'Invalid asset ID',
    LOCKED_DUCKS_FETCH_FAILED: 'Failed to fetch locked ducks',
} as const;

// API Endpoints
export const DUCKS_API_ENDPOINTS = {
    DUCKS_BASE: '/api/v2/ducks',
    getDuckDetails: (assetId: string) => `/api/v2/ducks/${assetId}`,
    getDuckConnections: (assetId: string) => `/api/v2/ducks/${assetId}/connections`,
    getLockedDucks: (addressId: string) => `/api/v2/ducks/locked-on/${addressId}`,
    getAchievements: () => '/api/v2/ducks/nft/achievement',
} as const;

// Sort Options
export const SORT_OPTIONS = {
    GENERATION_ASC: { generation: 1 },
    GENERATION_DESC: { generation: -1 },
    LEVEL_ASC: { level: 1 },
    LEVEL_DESC: { level: -1 },
    NAME_ASC: { name: 1 },
    NAME_DESC: { name: -1 },
} as const;

export { HTTP_STATUS };
