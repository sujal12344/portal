/**
 * Eagles API Test Constants and Fixtures
 * Eagle-specific test data for V2 API tests
 */
// Valid Asset IDs for testing
export const VALID_ASSET_IDS = {
    EAGLE_1: '7N17R48eyjiNFEATNSkXBFr4UdvvPwDaFwe2q9Bk94SE',
    EAGLE_2: 'GVH9xm1EsuQGLnfP7N1XfeJpMWVyT4EPhw1Zsy4FRM8C',
    SPECIAL_CHARS: 'special@#$%',
    MULTI: 'multi_eagle',
} as const;

// Invalid Asset IDs for error testing
export const INVALID_ASSET_IDS = {
    INVALID: 'invalid_id',
    EMPTY: 'empty_id',
    NONEXISTENT: 'nonexistent',
    ERROR: 'error_id',
    NULL: 'null_id',
} as const;

// Mock Eagle Entities
export const createMockEagle = (overrides: any = {}) => ({
    id: 'eagle_123',
    assetId: VALID_ASSET_IDS.EAGLE_1,
    name: 'Test Eagle',
    generation: 1,
    level: 5,
    rarity: 'common',
    attributes: {
        vision: 10,
        flight: 8,
        precision: 7,
    },
    ...overrides,
});

export const createMockEagleWithSpecialChars = () => ({
    id: 'eagle_special',
    assetId: VALID_ASSET_IDS.SPECIAL_CHARS,
    name: 'Special Eagle',
    generation: 1,
    level: 1,
});

// Mock Locked Eagles (for locked-on endpoint)
export const createMockLockedEagles = (count: number = 3) => {
    const eagles = [];
    for (let i = 0; i < count; i++) {
        eagles.push({
            id: `locked_eagle_${i + 1}`,
            assetId: `asset_${i + 1}`,
            name: `Locked Eagle ${i + 1}`,
            generation: Math.floor(Math.random() * 10) + 1,
            level: Math.floor(Math.random() * 20) + 1,
            lockedUntil: Date.now() + 86400000 * (i + 1), // locked for i+1 days
            rarity: ['common', 'rare', 'epic', 'legendary'][i % 4],
        });
    }
    return eagles;
};

// Error Messages
export const EAGLES_ERROR_MESSAGES = {
    CACHE_ERROR: 'Cache error',
    CONNECTION_FETCH_FAILED: 'Connection fetch failed',
    EAGLE_NOT_FOUND: 'Eagle not found',
    INVALID_ASSET_ID: 'Invalid asset ID',
    LOCKED_EAGLES_FETCH_FAILED: 'Failed to fetch locked eagles',
} as const;

const EAGLES_API_ENDPOINT = '/api/v2/eagles';

// API Endpoints - Standardized naming for dynamic test generation
export const EAGLES_API_ENDPOINTS = {
    BASE: EAGLES_API_ENDPOINT,
    getDetails: (assetId: string) => `${EAGLES_API_ENDPOINT}/${assetId}`,
    getConnections: (assetId: string) => `${EAGLES_API_ENDPOINT}/${assetId}/connections`,
    getLockedOn: (addressId: string) => `${EAGLES_API_ENDPOINT}/locked-on/${addressId}`,
    getAchievements: () => `${EAGLES_API_ENDPOINT}/nft/achievement`,
} as const;
