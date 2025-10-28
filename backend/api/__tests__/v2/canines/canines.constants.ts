/**
 * Canines API Test Constants and Fixtures
 * Canine-specific test data for V2 API tests
 */
// Valid Asset IDs for testing
export const VALID_ASSET_IDS = {
    CANINE_1: 'CURRG24Lwtx7foxsjDwkwvhqRiVxDsWujLbRg3cHhAuL',
    CANINE_2: 'AU2Lw3FqNe2WRHbGVxDDsfvtumhiU93jpyom3PRzosvN',
    SPECIAL_CHARS: 'special@#$%',
    MULTI: 'multi_canine',
} as const;

// Invalid Asset IDs for error testing
export const INVALID_ASSET_IDS = {
    INVALID: 'invalid_id',
    EMPTY: 'empty_id',
    NONEXISTENT: 'nonexistent',
    ERROR: 'error_id',
    NULL: 'null_id',
} as const;

// Mock Canine Entities
export const createMockCanine = (overrides: any = {}) => ({
    id: 'canine_123',
    assetId: VALID_ASSET_IDS.CANINE_1,
    name: 'Test Canine',
    generation: 1,
    level: 5,
    rarity: 'common',
    attributes: {
        loyalty: 10,
        speed: 8,
        agility: 7,
    },
    ...overrides,
});

export const createMockCanineWithSpecialChars = () => ({
    id: 'canine_special',
    assetId: VALID_ASSET_IDS.SPECIAL_CHARS,
    name: 'Special Canine',
    generation: 1,
    level: 1,
});

// Mock Locked Canines (for locked-on endpoint)
export const createMockLockedCanines = (count: number = 3) => {
    const canines = [];
    for (let i = 0; i < count; i++) {
        canines.push({
            id: `locked_canine_${i + 1}`,
            assetId: `asset_${i + 1}`,
            name: `Locked Canine ${i + 1}`,
            generation: Math.floor(Math.random() * 10) + 1,
            level: Math.floor(Math.random() * 20) + 1,
            lockedUntil: Date.now() + 86400000 * (i + 1), // locked for i+1 days
            rarity: ['common', 'rare', 'epic', 'legendary'][i % 4],
        });
    }
    return canines;
};

// Error Messages
export const CANINES_ERROR_MESSAGES = {
    CACHE_ERROR: 'Cache error',
    CONNECTION_FETCH_FAILED: 'Connection fetch failed',
    CANINE_NOT_FOUND: 'Canine not found',
    INVALID_ASSET_ID: 'Invalid asset ID',
    LOCKED_CANINES_FETCH_FAILED: 'Failed to fetch locked canines',
} as const;

const CANINES_API_ENDPOINT = '/api/v2/canines';

// API Endpoints - Standardized naming for dynamic test generation
export const CANINES_API_ENDPOINTS = {
    BASE: CANINES_API_ENDPOINT,
    getDetails: (assetId: string) => `${CANINES_API_ENDPOINT}/${assetId}`,
    getConnections: (assetId: string) => `${CANINES_API_ENDPOINT}/${assetId}/connections`,
    getLockedOn: (addressId: string) => `${CANINES_API_ENDPOINT}/locked-on/${addressId}`,
    getAchievements: () => `${CANINES_API_ENDPOINT}/nft/achievement`,
} as const;
