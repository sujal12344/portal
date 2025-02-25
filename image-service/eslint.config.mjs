import globals from 'globals';
import pluginJs from '@eslint/js';
import tseslint from 'typescript-eslint';
import tsParser from '@typescript-eslint/parser';
import unusedImports from 'eslint-plugin-unused-imports';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** @type {import('eslint').Linter.Config[]} */
export default [
    {
        plugins: {
            '@typescript-eslint': tseslint.plugin,
            'unused-imports': unusedImports,
            'js': pluginJs,
        },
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
    { files: ['**/*.{js,mjs,cjs,ts}'] },
    {
        ignores: ['*.js', '*.mjs', 'node_modules', 'build', '*.d.ts'],
    },
    {
        rules: {
            'no-debugger': 'warn',
            '@typescript-eslint/no-explicit-any': 'warn',
            'unused-imports/no-unused-imports': 'error',
            'unused-imports/no-unused-vars': [
                'error',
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
