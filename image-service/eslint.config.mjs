import { dirname } from 'path';
import { fileURLToPath } from 'url';
import tseslint from "typescript-eslint";
import importEslint from 'eslint-plugin-import';
import tsParser from '@typescript-eslint/parser';
import { fixupPluginRules } from "@eslint/compat";
import unusedImports from "eslint-plugin-unused-imports";
import globals from 'globals'

const __dirname = dirname(fileURLToPath(import.meta.url));


export default tseslint.config(
    {
        plugins: {
            '@typescript-eslint': tseslint.plugin,
            'unused-imports': fixupPluginRules(unusedImports),
            'import': importEslint,
        },
    },
    {
        languageOptions: {
            globals: globals.browser,
            parser: tsParser,
            // parserOptions: {
            //     project: './tsconfig.json',
            //     projectService: true,
            //     tsconfigRootDir: __dirname,
            // },
        }
    },
    { files: ["**/*.{js,mjs,cjs,ts}"] },
    {
        ignores: [
            '*.js',
            '*.mjs',
            'node_modules',
            'dist',
        ]
    },
    {
        rules: {
            'no-undef': 'off',
            'no-console': ['warn', { allow: ['error', 'warn', 'info'] }],
            'no-debugger': 'warn',
            '@typescript-eslint/no-explicit-any': 'warn',
            'no-param-reassign': 'error',
            'prefer-const': 'warn',
            // 'new-cap': 'warn',
            'no-nested-ternary': 'warn',
            "unused-imports/no-unused-imports": "error",
            "unused-imports/no-unused-vars": [
                "warn",
                {
                    "vars": "all",
                    "varsIgnorePattern": "^_",
                    "args": "after-used",
                    "argsIgnorePattern": "^_",
                },
            ]
        }
    });
