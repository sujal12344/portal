/**
 * Mutants API Test Constants and Fixtures
 * Mutant-specific test data for V2 API tests
 */
// Valid Asset IDs for testing
export const VALID_ASSET_IDS = {
    MUTANT_1: '8J4v8z32Jc9v6RCGSpAkfCydxJMxp1yk4Khom2tTgGnK',
    MUTANT_2: 'BLVU1cmBK1ggQcgVvT4pjKUCTpapQLqXhMCgxjVv73BU',
    SPECIAL_CHARS: 'special@#$%',
    MULTI: 'multi_mutant',
} as const;

// Invalid Asset IDs for error testing
export const INVALID_ASSET_IDS = {
    INVALID: 'invalid_id',
    EMPTY: 'empty_id',
    NONEXISTENT: 'nonexistent',
    ERROR: 'error_id',
    NULL: 'null_id',
} as const;

// Mock Mutant Entities
export const createMockMutant = (overrides: any = {}) => ({
    id: 'mutant_123',
    assetId: VALID_ASSET_IDS.MUTANT_1,
    name: 'Test Mutant',
    generation: 1,
    level: 5,
    rarity: 'common',
    attributes: {
        power: 10,
        mutation: 8,
        adaptability: 7,
    },
    ...overrides,
});

export const createMockMutantWithSpecialChars = () => ({
    id: 'mutant_special',
    assetId: VALID_ASSET_IDS.SPECIAL_CHARS,
    name: 'Special Mutant',
    generation: 1,
    level: 1,
});

// Mock Locked Mutants (for locked-on endpoint)
export const createMockLockedMutants = (count: number = 3) => {
    const mutants = [];
    for (let i = 0; i < count; i++) {
        mutants.push({
            id: `locked_mutant_${i + 1}`,
            assetId: `asset_${i + 1}`,
            name: `Locked Mutant ${i + 1}`,
            generation: Math.floor(Math.random() * 10) + 1,
            level: Math.floor(Math.random() * 20) + 1,
            lockedUntil: Date.now() + 86400000 * (i + 1), // locked for i+1 days
            rarity: ['common', 'rare', 'epic', 'legendary'][i % 4],
        });
    }
    return mutants;
};

// Error Messages
export const MUTANTS_ERROR_MESSAGES = {
    CACHE_ERROR: 'Cache error',
    CONNECTION_FETCH_FAILED: 'Connection fetch failed',
    MUTANT_NOT_FOUND: 'Mutant not found',
    INVALID_ASSET_ID: 'Invalid asset ID',
    LOCKED_MUTANTS_FETCH_FAILED: 'Failed to fetch locked mutants',
} as const;

const MUTANTS_API_ENDPOINT = '/api/v2/mutants';

// API Endpoints - Standardized naming for dynamic test generation
export const MUTANTS_API_ENDPOINTS = {
    BASE: MUTANTS_API_ENDPOINT,
    getDetails: (assetId: string) => `${MUTANTS_API_ENDPOINT}/${assetId}`,
    getConnections: (assetId: string) => `${MUTANTS_API_ENDPOINT}/${assetId}/connections`,
    getLockedOn: (addressId: string) => `${MUTANTS_API_ENDPOINT}/locked-on/${addressId}`,
    getAchievements: () => `${MUTANTS_API_ENDPOINT}/nft/achievement`,
} as const;
