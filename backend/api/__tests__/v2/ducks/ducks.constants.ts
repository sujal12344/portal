/**
 * Ducks API Test Constants and Fixtures
 * Duck-specific test data for V2 API tests
 */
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

const DUCKS_API_ENDPOINT = '/api/v2/ducks';
// API Endpoints - Standardized naming for dynamic test generation
export const DUCKS_API_ENDPOINTS = {
    BASE: DUCKS_API_ENDPOINT,
    getDetails: (assetId: string) => `${DUCKS_API_ENDPOINT}/${assetId}`,
    getConnections: (assetId: string) => `${DUCKS_API_ENDPOINT}/${assetId}/connections`,
    getLockedOn: (addressId: string) => `${DUCKS_API_ENDPOINT}/locked-on/${addressId}`,
    getAchievements: () => `${DUCKS_API_ENDPOINT}/nft/achievement`,

    // Legacy names for backward compatibility (if needed)
    DUCKS_BASE: DUCKS_API_ENDPOINT,
    getDuckDetails: (assetId: string) => `${DUCKS_API_ENDPOINT}/${assetId}`,
    getDuckConnections: (assetId: string) => `${DUCKS_API_ENDPOINT}/${assetId}/connections`,
    getLockedDucks: (addressId: string) => `${DUCKS_API_ENDPOINT}/locked-on/${addressId}`,
} as const;
