/**
 * Shared Test Setup Utilities
 * Helper functions to reduce repetition in animal test files
 */

import { AnimalConstants } from './animalTestGenerator';

interface ConstantsInput {
    VALID_ASSET_IDS: Record<string, string>;
    INVALID_ASSET_IDS: Record<string, string>;
    VALID_ADDRESS_IDS: Record<string, string>;
    API_ENDPOINTS: any;
    ERROR_MESSAGES: Record<string, string>;
    createMockEntity: (overrides?: any) => any;
    createMockEntityWithSpecialChars: () => any;
    createMockConnections: (assetId: string, count?: number) => any;
    createMockLockedEntities: (count?: number) => any[];
}

/**
 * Builds a standardized AnimalConstants object
 * Reduces repetition in test files by providing a consistent structure
 * All animal constants files MUST follow the standardized naming convention:
 * - BASE, getDetails, getConnections, getLockedOn, getAchievements
 */
export function buildAnimalConstants(input: ConstantsInput): AnimalConstants {
    return {
        VALID_ASSET_IDS: input.VALID_ASSET_IDS,
        INVALID_ASSET_IDS: input.INVALID_ASSET_IDS,
        VALID_ADDRESS_IDS: input.VALID_ADDRESS_IDS,
        API_ENDPOINTS: {
            BASE: input.API_ENDPOINTS.BASE,
            getDetails: input.API_ENDPOINTS.getDetails,
            getConnections: input.API_ENDPOINTS.getConnections,
            getLockedOn: input.API_ENDPOINTS.getLockedOn,
            getAchievements: input.API_ENDPOINTS.getAchievements,
        },
        ERROR_MESSAGES: input.ERROR_MESSAGES,
        createMockEntity: input.createMockEntity,
        createMockEntityWithSpecialChars: input.createMockEntityWithSpecialChars,
        createMockConnections: input.createMockConnections,
        createMockLockedEntities: input.createMockLockedEntities,
    };
}
