import globals from 'globals';
import pluginJs from '@eslint/js';
import tseslint from 'typescript-eslint';
import pluginReact from 'eslint-plugin-react';
import { dirname } from 'path';
import { fileURLToPath } from 'url';
import reactHooksEslint from 'eslint-plugin-react-hooks';
import reactEslint from 'eslint-plugin-react';
import importEslint from 'eslint-plugin-import';
import tsParser from '@typescript-eslint/parser';
import { fixupPluginRules } from '@eslint/compat';
import unusedImports from 'eslint-plugin-unused-imports';

const __dirname = dirname(fileURLToPath(import.meta.url));

/** @type {import('eslint').Linter.Config[]} */
export default [
    {
        plugins: {
            '@typescript-eslint': tseslint.plugin,
            'react-hooks': reactHooksEslint,
            'react': reactEslint,
            'import': importEslint,
            'unused-imports': fixupPluginRules(unusedImports),
        },
    },
    { files: ['**/*.js', '**/*.jsx', '**/*.tsx', '**/*.ts', '**/*.mjs', '**./*.cjs'] },
    {
        languageOptions: {
            globals: globals.browser,
            parser: tsParser,
            parserOptions: {
                project: './tsconfig.json',
                projectService: true,
                tsconfigRootDir: __dirname,
            },
        },
    },
    {
        ignores: [
            '**/*.js',
            '**/*.mjs',
            'node_modules',
            'build',
            'src/utils/localStorage.js',
            'src/services/utils.js',
            'src/components/old-pages/Portfolio/misc.js',
            'dev-mongo/**/*',
            'cache/**/*',
            'health-check',
            'image-service/**/*',
            'shared/**/*',
            'public/',
            'hunt/',
            'backend/',
            '**/*.test.*',
            'configs/',
            '**/*.config.*',
            '**/*.d.ts',
        ],
    },
    {
        rules: {
            // '@typescript-eslint/no-unsafe-argument': 'error', // Need be integrated in a separated branch
            // '@typescript-eslint/no-unsafe-assignment': 'error',// Need be integrated in a separated branch
            // '@typescript-eslint/no-unsafe-call': 'error',// Need be integrated in a separated branch
            // '@typescript-eslint/no-unsafe-member-access': 'error', // Need be integrated in a separated branch
            // '@typescript-eslint/no-unsafe-return': 'error',// Need be integrated in a separated branch
            '@typescript-eslint/no-explicit-any': 'warn', // Need a ticket to be switched to error
            '@typescript-eslint/prefer-find': 'error',
            // '@typescript-eslint/prefer-enum-initializers': 'error',
            '@typescript-eslint/promise-function-async': 'error',
            'no-console': ['warn', { allow: ['error', 'warn', 'info'] }],
            'react-hooks/exhaustive-deps': 'error',
            'no-param-reassign': 'error',
            'prefer-const': 'warn',
            'new-cap': 'warn',
            'no-nested-ternary': 'warn',
            'react/no-array-index-key': 'error',
            'unused-imports/no-unused-imports': 'error',
            'unused-imports/no-unused-vars': [
                'warn',
                {
                    vars: 'all',
                    varsIgnorePattern: '^_',
                    args: 'after-used',
                    argsIgnorePattern: '^_',
                },
            ],
        },
    },
];
