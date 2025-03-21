import globals from "globals";
import pluginJs from "@eslint/js";
import tseslint from "typescript-eslint";


/** @type {import('eslint').Linter.Config[]} */
export default [
  {files: ["**/*.{js,mjs,cjs,ts}"]},
  {languageOptions: { globals: globals.browser }},
  pluginJs.configs.recommended,
  ...tseslint.configs.recommended,
  {ignores: [
    '*.js',
    '*.mjs',
    'node_modules',
    'dist',
  ]},
  {rules: {
    'no-console': ['warn', { allow: ['info', 'warn', 'error'] }], // in a separated branch change it to error
    'no-debugger': 'warn',
    '@typescript-eslint/no-explicit-any': 'warn',
  }},
];