/** @type {import('jest').Config} */
module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    testMatch: ['**/api/__tests__/v2/**/*.test.ts'],
    setupFilesAfterEnv: ['<rootDir>/api/__tests__/setup/jest.setup.ts'],
    moduleNameMapper: {
        '^\\$shared/utils/getEnv$': '<rootDir>/api/__tests__/mocks/getEnv.ts',
        '^\\$shared/utils/env$': '<rootDir>/api/__tests__/mocks/env.ts',
        '^\\$shared/(.*)$': '<rootDir>/../shared/$1',
        '^import\\.meta$': '<rootDir>/api/__tests__/mocks/import-meta.js',
    },
    testTimeout: 30000,
    verbose: true,
    collectCoverage: false,
    forceExit: true,
    detectOpenHandles: true,
    // Fix ES module issues
    extensionsToTreatAsEsm: [],
    globals: {
        'ts-jest': {
            useESM: false,
        },
        'import.meta': {
            env: {
                VITE_ENV_TYPE: 'test',
                NODE_ENV: 'test',
            },
        },
    },
    transformIgnorePatterns: ['node_modules/(?!(.*\\.mjs$|@waves))'],
};
