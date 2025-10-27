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
