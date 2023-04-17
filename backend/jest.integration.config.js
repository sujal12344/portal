// eslint-disable-next-line node/no-unpublished-require
const { createJestPreset } = require('ts-jest');

module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    transform: createJestPreset().transform,
    testMatch: ['**/__it-tests__/**/*.[jt]s?(x)', '**/?(*.)+(spec|test).[jt]s?(x)'],
};
