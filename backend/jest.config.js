/** @type {import("ts-jest").JestConfigWithTsJest} */
module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    testMatch: ['**/__tests__/**/*.[jt]s?(x)', '**/?(*.)+(spec|test).[jt]s?(x)', '!**/__it-tests__/**/*.[jt]s?(x)'],
    testPathIgnorePatterns: [
        '/node_modules/',
        '\\.constants\\.(ts|js)$',
        '\\.helpers\\.(ts|js)$',
        '__tests__/v2/shared/', // Ignore shared utility files
        '__tests__/v2/constants\\.', // Ignore constants file
    ],
    moduleNameMapper: {
        '^\\$shared/utils/getEnv$': '<rootDir>/jest.mocks.js',
        '^\\$shared/(.*)$': '<rootDir>/../shared/$1',
    },
    moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
    transform: {
        '^.+\\.(ts|tsx)$': 'ts-jest',
    },
    setupFiles: ['<rootDir>/jest.setup.js'],
    maxWorkers: 1, // Run tests serially to avoid timeout issues
    testTimeout: 30000, // 30 seconds timeout for slow router initialization
};
