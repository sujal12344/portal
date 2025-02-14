import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import viteTsconfigPaths from 'vite-tsconfig-paths';
import { config } from 'dotenv';
import eslintPlugin from 'vite-plugin-eslint';

config();

export default defineConfig({
    // depending on your application, base can also be "/"
    base: '',
    plugins: [react(), viteTsconfigPaths(), eslintPlugin()],
    resolve: {
        alias: {
            '@': '/src',
        },
    },
    define: {
        'global': 'globalThis',
        'process.env': process.env,
    },
    optimizeDeps: {
        exclude: ['chunk-CZHYHOZ6'], // Exclude the problematic dependency
    },
    build: {
        outDir: 'build',
    },
    server: {
        // this ensures that the browser opens upon server start
        open: true,
        // this sets a default port to 3000
        port: 3000,
    },
});
