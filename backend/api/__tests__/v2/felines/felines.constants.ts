/**
 * Felines API Test Constants and Fixtures
 * Feline-specific test data for V2 API tests
 */
// Valid Asset IDs for testing
export const VALID_ASSET_IDS = {
    FELINE_1: 'F1lineAssetID1234567890abcdefghijk',
    FELINE_2: 'F2lineAssetID0987654321zyxwvutsrqp',
    SPECIAL_CHARS: 'special@#$%',
    MULTI: 'multi_feline',
} as const;

// Invalid Asset IDs for error testing
export const INVALID_ASSET_IDS = {
    INVALID: 'invalid_id',
    EMPTY: 'empty_id',
    NONEXISTENT: 'nonexistent',
    ERROR: 'error_id',
    NULL: 'null_id',
} as const;

// Mock Feline Entities
export const createMockFeline = (overrides: any = {}) => ({
    id: 'feline_123',
    assetId: VALID_ASSET_IDS.FELINE_1,
    name: 'Test Feline',
    generation: 1,
    level: 5,
    rarity: 'common',
    attributes: {
        agility: 10,
        stealth: 8,
        grace: 7,
    },
    ...overrides,
});

export const createMockFelineWithSpecialChars = () => ({
    id: 'feline_special',
    assetId: VALID_ASSET_IDS.SPECIAL_CHARS,
    name: 'Special Feline',
    generation: 1,
    level: 1,
});

// Mock Locked Felines (for locked-on endpoint)
export const createMockLockedFelines = (count: number = 3) => {
    const felines = [];
    for (let i = 0; i < count; i++) {
        felines.push({
            id: `locked_feline_${i + 1}`,
            assetId: `asset_${i + 1}`,
            name: `Locked Feline ${i + 1}`,
            generation: Math.floor(Math.random() * 10) + 1,
            level: Math.floor(Math.random() * 20) + 1,
            lockedUntil: Date.now() + 86400000 * (i + 1), // locked for i+1 days
            rarity: ['common', 'rare', 'epic', 'legendary'][i % 4],
        });
    }
    return felines;
};

// Error Messages
export const FELINES_ERROR_MESSAGES = {
    CACHE_ERROR: 'Cache error',
    CONNECTION_FETCH_FAILED: 'Connection fetch failed',
    FELINE_NOT_FOUND: 'Feline not found',
    INVALID_ASSET_ID: 'Invalid asset ID',
    LOCKED_FELINES_FETCH_FAILED: 'Failed to fetch locked felines',
} as const;

const FELINES_API_ENDPOINT = '/api/v2/felines';

// API Endpoints - Standardized naming for dynamic test generation
export const FELINES_API_ENDPOINTS = {
    BASE: FELINES_API_ENDPOINT,
    getDetails: (assetId: string) => `${FELINES_API_ENDPOINT}/${assetId}`,
    getConnections: (assetId: string) => `${FELINES_API_ENDPOINT}/${assetId}/connections`,
    getLockedOn: (addressId: string) => `${FELINES_API_ENDPOINT}/locked-on/${addressId}`,
    getAchievements: () => `${FELINES_API_ENDPOINT}/nft/achievement`,
} as const;
