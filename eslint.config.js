import { dirname } from 'path';
import { fileURLToPath } from 'url';
import tseslint from 'typescript-eslint';
import reactHooksEslint from 'eslint-plugin-react-hooks';
import reactEslint from 'eslint-plugin-react';
import importEslint from 'eslint-plugin-import';
import tsParser from '@typescript-eslint/parser';

const __dirname = dirname(fileURLToPath(import.meta.url));

export default tseslint.config({
    plugins: {
        '@typescript-eslint': tseslint.plugin,
        'react-hooks': reactHooksEslint,
        'react': reactEslint,
        'import': importEslint,
    },
    languageOptions: {
        parser: tsParser,
        parserOptions: {
            project: './tsconfig.json',
            projectService: true,
            tsconfigRootDir: __dirname,
        },
    },
    files: ['**/*.js', '**/*.jsx', '**/*.tsx', '**/*.ts'],
    ignores: [
        '*.js',
        '*.mjs',
        'node_modules',
        'dist',
        'src/utils/localStorage.js',
        'src/services/utils.js',
        'src/components/old-pages/Portfolio/misc.js',
        'dev-mongo/**/*',
        'cache/**/*',
        'health-check',
        '**/*.test.*',
    ],
    rules: {
        // '@typescript-eslint/no-unsafe-argument': 'error', // Need be integrated in a separated branch
        // '@typescript-eslint/no-unsafe-assignment': 'error',// Need be integrated in a separated branch
        // '@typescript-eslint/no-unsafe-call': 'error',// Need be integrated in a separated branch
        // '@typescript-eslint/no-unsafe-member-access': 'error', // Need be integrated in a separated branch
        // '@typescript-eslint/no-unsafe-return': 'error',// Need be integrated in a separated branch
        '@typescript-eslint/no-explicit-any': 'warn', // Need a ticket to be switched to error
        'react-hooks/exhaustive-deps': 'error',
        'no-param-reassign': 'error',
        'prefer-const': 'warn',
        'new-cap': 'warn',
        'no-nested-ternary': 'warn',
        'react/no-array-index-key': 'error',
    },
});
