import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
    test: {
        environment: 'node',
        globals: true,
        include: ['**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
        exclude: ['**/__it-tests__/**/*', 'node_modules/**'],
    },
    resolve: {
        alias: {
            $shared: path.resolve(__dirname, '../shared'),
        },
    },
    define: {
        'import.meta.env.VITE_ENV_TYPE': '"test"',
    },
    optimizeDeps: {
        exclude: ['@keeper-wallet/swap-client'],
    },
});
