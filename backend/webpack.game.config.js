const nodeExternals = require('webpack-node-externals');
const path = require('path');
const { ProvidePlugin } = require('webpack');

module.exports = {
    mode: process.env.NODE_ENV,
    entry: {
        gameServer: './gameServer.ts',
        gameWorker: './game/bullmq/index.ts',
    },
    target: 'node',
    output: {
        path: path.resolve(__dirname),
        filename: '[name].js',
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
        new ProvidePlugin({
            WebSocket: 'ws',
        }),
    ],
};
