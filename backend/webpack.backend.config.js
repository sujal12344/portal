const nodeExternals = require('webpack-node-externals');
const NodemonPlugin = require('nodemon-webpack-plugin');
const { ProvidePlugin } = require('webpack');
const path = require('path');

module.exports = {
    mode: process.env.NODE_ENV,
    entry: './index.ts',
    target: 'node',
    output: {
        path: path.resolve(__dirname, 'bundles'),
        filename: 'bundle.js',
    },
    resolve: {
        extensions: ['.ts', '.js'],
        alias: {
            $shared: path.resolve(__dirname, '../shared'),
        },
    },
    module: {
        rules: [
            {
                test: /\.m?js$/,
                use: 'babel-loader',
                include: [__dirname, path.resolve(__dirname, '../shared')],
                exclude: /(node_modules|bower_components)/,
            },
            { test: /\.ts$/, use: ['ts-loader'] },
            { test: /\.svg$/, use: 'raw-loader' },
            { test: /\.css$/, use: 'raw-loader' },
        ],
    },
    optimization: {
        minimize: false,
    },
    externals: [
        nodeExternals({
            allowlist: '@keeper-wallet/swap-client',
        }),
    ],
    plugins: [
        new NodemonPlugin({
            nodeArgs: ['--inspect=9002'],
            env: {
                NODE_ENV: process.env.NODE_ENV,
            },
        }),
        new ProvidePlugin({
            WebSocket: 'ws',
        }),
    ],
};
