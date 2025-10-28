/**
 * Common Test Constants
 * Shared across all V2 API tests
 */

// HTTP Status Codes
export const HTTP_STATUS = {
    OK: 200,
    CREATED: 201,
    NO_CONTENT: 204,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    UNPROCESSABLE_ENTITY: 422,
    INTERNAL_SERVER_ERROR: 500,
    SERVICE_UNAVAILABLE: 503,
} as const;

// Common Error Messages
export const COMMON_ERROR_MESSAGES = {
    CACHE_ERROR: 'Cache error',
    INVALID_REQUEST: 'Invalid request',
    NOT_FOUND: 'Not found',
    INTERNAL_ERROR: 'Internal server error',
} as const;

// Common Response Fields
export const RESPONSE_FIELDS = {
    DATA: 'data',
    ENTITY: 'entity',
    ERROR: 'error',
    MESSAGE: 'message',
    STATUS: 'status',
} as const;

// Test Timeouts
export const TEST_TIMEOUTS = {
    SHORT: 5000,
    MEDIUM: 10000,
    LONG: 30000,
} as const;

// Valid Address IDs for testing
export const VALID_ADDRESS_IDS = {
    ADDRESS_1: '3NAUueAeaaQ26jRphGw9NLQyo4tbxTKderW',
    ADDRESS_2: '3P8ejTkfRpz9WqCwCuihesNXU5k3JwqhFXH',
    EMPTY_ADDRESS: '3PEmptyAddressNoLockedCanines123456789',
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
