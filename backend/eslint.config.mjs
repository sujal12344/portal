import globals from "globals";
import tseslint from "typescript-eslint";
import { fixupPluginRules } from "@eslint/compat";
import unusedImports from 'eslint-plugin-unused-imports'

/** @type {import('eslint').Linter.Config[]} */
export default [
    {
        plugins: {
            'unused-imports': fixupPluginRules(unusedImports)
        }
    },
    { files: ["**/*.{js,mjs,cjs,ts}"] },
    { languageOptions: { globals: globals.browser } },
    ...tseslint.configs.recommended,
    { ignores: ['tsconfig.json', 'migrations', 'node_modules', 'build', '**/*.test.*', '*.mjs', '*.js', 'bundles'] },
    {
        rules: {
            'no-console': ['warn', { allow: ["warn", "info", "error"] }],
            'no-debugger': 'warn',
            "@typescript-eslint/no-explicit-any": "warn",
            '@typescript-eslint/no-unused-vars': [
                'warn',
                {
                    argsIgnorePattern: '^_',
                    varsIgnorePattern: '^_',
                    caughtErrorsIgnorePattern: '^_',
                    ignoreRestSiblings: true,
                },
            ],
            "unused-imports/no-unused-imports": "error",

        }
    }
];