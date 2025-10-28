/**
 * Turtles API Test Constants and Fixtures
 * Turtle-specific test data for V2 API tests
 */

import { HTTP_STATUS } from '../constants';

// Valid Asset IDs for testing
export const VALID_ASSET_IDS = {
    TURTLE_1: '8d1FnL59nEUzRurmtZSrz1bSdviRHu7rrj78adDwGtLs',
    TURTLE_2: '9cn33YU8jJWtmya9HQwcBddLMwpaSiGV7w8xuj89taK',
    SPECIAL_CHARS: 'special@#$%',
    MULTI: 'multi_turtle',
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
    EMPTY_ADDRESS: '3PEmptyAddressNoLockedTurtles123456789',
} as const;

// Mock Turtle Entities
export const createMockTurtle = (overrides: any = {}) => ({
    id: 'turtle_123',
    assetId: VALID_ASSET_IDS.TURTLE_1,
    name: 'Test Turtle',
    generation: 1,
    level: 5,
    rarity: 'common',
    attributes: {
        defense: 10,
        stamina: 8,
        wisdom: 7,
    },
    ...overrides,
});

export const createMockTurtleWithSpecialChars = () => ({
    id: 'turtle_special',
    assetId: VALID_ASSET_IDS.SPECIAL_CHARS,
    name: 'Special Turtle',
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

// Mock Locked Turtles (for locked-on endpoint)
export const createMockLockedTurtles = (count: number = 3) => {
    const turtles = [];
    for (let i = 0; i < count; i++) {
        turtles.push({
            id: `locked_turtle_${i + 1}`,
            assetId: `asset_${i + 1}`,
            name: `Locked Turtle ${i + 1}`,
            generation: Math.floor(Math.random() * 10) + 1,
            level: Math.floor(Math.random() * 20) + 1,
            lockedUntil: Date.now() + 86400000 * (i + 1), // locked for i+1 days
            rarity: ['common', 'rare', 'epic', 'legendary'][i % 4],
        });
    }
    return turtles;
};

// Error Messages
export const TURTLES_ERROR_MESSAGES = {
    CACHE_ERROR: 'Cache error',
    CONNECTION_FETCH_FAILED: 'Connection fetch failed',
    TURTLE_NOT_FOUND: 'Turtle not found',
    INVALID_ASSET_ID: 'Invalid asset ID',
    LOCKED_TURTLES_FETCH_FAILED: 'Failed to fetch locked turtles',
} as const;

// API Endpoints
export const TURTLES_API_ENDPOINTS = {
    TURTLES_BASE: '/api/v2/turtles',
    getTurtleDetails: (assetId: string) => `/api/v2/turtles/${assetId}`,
    getTurtleConnections: (assetId: string) => `/api/v2/turtles/${assetId}/connections`,
    getLockedTurtles: (addressId: string) => `/api/v2/turtles/locked-on/${addressId}`,
    getAchievements: () => '/api/v2/turtles/nft/achievement',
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
