/**
 * Turtles API Test Constants and Fixtures
 * Turtle-specific test data for V2 API tests
 */
// Valid Asset IDs for testing
export const VALID_ASSET_IDS = {
    TURTLE_1: 'Huccne2DuEZUQbL5WqGDahpdkzCmeW7Q8fi4UA6uUqi3',
    TURTLE_2: 'Gu8aqMdn8SeA6huUxaq3LQLiJryoTAMsLjQZxsEJ57SS',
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

const TURTLES_API_ENDPOINT = '/api/v2/turtles';

// API Endpoints - Standardized naming for dynamic test generation
export const TURTLES_API_ENDPOINTS = {
    BASE: TURTLES_API_ENDPOINT,
    getDetails: (assetId: string) => `${TURTLES_API_ENDPOINT}/${assetId}`,
    getConnections: (assetId: string) => `${TURTLES_API_ENDPOINT}/${assetId}/connections`,
    getLockedOn: (addressId: string) => `${TURTLES_API_ENDPOINT}/locked-on/${addressId}`,
    getAchievements: () => `${TURTLES_API_ENDPOINT}/nft/achievement`,

    // Legacy names for backward compatibility (if needed)
    TURTLES_BASE: TURTLES_API_ENDPOINT,
    getTurtleDetails: (assetId: string) => `${TURTLES_API_ENDPOINT}/${assetId}`,
    getTurtleConnections: (assetId: string) => `${TURTLES_API_ENDPOINT}/${assetId}/connections`,
    getLockedTurtles: (addressId: string) => `${TURTLES_API_ENDPOINT}/locked-on/${addressId}`,
} as const;
