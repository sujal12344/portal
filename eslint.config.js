import tseslint from 'typescript-eslint';

export default tseslint.config({
    plugins: {
        '@typescript-eslint': tseslint.plugin,
    },
    languageOptions: {
        parser: tseslint.parser,
        parserOptions: {
            projectService: true,
            tsconfigRootDir: import.meta.dirname,
        },
    },
    ignores: [
        '*.js',
        '*.mjs',
        'node_modules',
        'dist',
        'src/utils/localStorage.js',
        'src/services/utils.js',
        'src/components/old-pages/Portfolio/misc.js',
    ],
    rules: {
        '@typescript-eslint/no-unsafe-argument': 'error',
        '@typescript-eslint/no-unsafe-assignment': 'error',
        '@typescript-eslint/no-unsafe-call': 'error',
        '@typescript-eslint/no-unsafe-member-access': 'error',
        '@typescript-eslint/no-unsafe-return': 'error',
    },
});
