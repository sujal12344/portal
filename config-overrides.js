/**
 * Project's customized Webpack Configuration Extension
 * ----------------------------------------------------
 *
 * this file is heavily inspired by `react-app-rewired` mechanism.
 *
 * it simply gives you the chance to hook into the default Webpack
 * configuration as it is provided by `create-react-app`, and to
 * change it so to match your project's needs.
 *
 * If you want to check out the default values look into:
 * `./node_modules/marcopeg-react-scripts/config/webpack.config.${env}.js`
 *
 */

const webpack = require('webpack');
const path = require('path');
const { alias } = require('react-app-rewire-alias');
const SpritePlugin = require('svg-sprite-loader/plugin');
const dotenv = require('dotenv');

if (process.env.ENV_TYPE === 'test') {
    dotenv.config({ path: '.env.test', encoding: 'utf-8', override: true });
}
if (process.env.ENV_TYPE === 'production') {
    dotenv.config({ path: '.env.production', encoding: 'utf-8', override: true });
}

console.log(process.env);

const customPaths = {
    '$/assets': path.resolve(__dirname, 'src/assets'),
    '$/browser': path.resolve(__dirname, 'src/browser'),
    '$/components': path.resolve(__dirname, 'src/components'),
    '$/pages': path.resolve(__dirname, 'src/pages'),
    '$/constants': path.resolve(__dirname, 'src/constants'),
    '$/features': path.resolve(__dirname, 'src/features'),
    '$/hooks': path.resolve(__dirname, 'src/hooks'),
    '$/services': path.resolve(__dirname, 'src/services'),
    '$/store': path.resolve(__dirname, 'src/store'),
    '$/styles': path.resolve(__dirname, 'src/styles'),
    '$/state': path.resolve(__dirname, 'src/state'),
    '$/types': path.resolve(__dirname, 'src/types'),
    '$/providers': path.resolve(__dirname, 'src/providers'),
    '$/utils': path.resolve(__dirname, 'src/utils'),
    '$/wrappers': path.resolve(__dirname, 'src/wrappers'),
    '$/contexts': path.resolve(__dirname, 'src/contexts'),

    '$shared': path.resolve(__dirname, 'shared'),
};

module.exports = {
    // The Webpack config to use when compiling your react app for development or production.
    webpack: function (webpackConfig) {
        webpackConfig.module.rules[1].oneOf.splice(0, 0, {
            test: /\.svg$/,
            include: String(path.resolve(__dirname, 'src/assets/sprite')),
            use: [
                {
                    loader: 'svg-sprite-loader',
                    options: {
                        extract: true,
                        outputPath: 'sprite/',
                    },
                },
                'svgo-loader',
            ],
        });

        // Support for use custom .eslintrc
        webpackConfig.module.rules.some((rule) => {
            if (Array.isArray(rule.use)) {
                const eslintUse = rule.use.find((item) =>
                    Object.keys(item.options).find((key) => key === 'useEslintrc'),
                );
                eslintOptions = eslintUse && eslintUse.options;
                if (eslintOptions) {
                    eslintOptions.useEslintrc = true;
                    return true;
                }
            }
        });
        if (process.env.NODE_ENV !== 'development') {
            webpackConfig.plugins = webpackConfig.plugins.filter((plugin) => {
                return plugin.constructor.name !== 'ForkTsCheckerWebpackPlugin';
            });
        }

        webpackConfig.plugins = (webpackConfig.plugins || []).concat([new SpritePlugin()]);

        // Allow cofiguration of router base href
        webpackConfig.plugins = (webpackConfig.plugins || []).concat([
            new webpack.DefinePlugin({
                'PUBLIC_URL': JSON.stringify(process.env.PUBLIC_URL),
                'process.env.ENV_TYPE': JSON.stringify(process.env.ENV_TYPE || 'production'),
                'process.env.APP_URL': JSON.stringify(process.env.APP_URL),
                'process.env.NODE_URL': JSON.stringify(process.env.NODE_URL),
                'process.env.DOMAIN_HOST': JSON.stringify(process.env.DOMAIN_HOST),
                'process.env.HUNT_SERVICE_URL': JSON.stringify(process.env.HUNT_SERVICE_URL),
                'process.env.HUNT_SERVICE_HOST': JSON.stringify(process.env.HUNT_SERVICE_HOST),
                'process.env.HUNT_WEB_SOCKET_URL': JSON.stringify(process.env.HUNT_WEB_SOCKET_URL),
                'process.env.API_URL': JSON.stringify(process.env.API_URL),
                'process.env.BLOCKCHAIN_URL': JSON.stringify(process.env.BLOCKCHAIN_URL),
                'process.env.SCAN_URL': JSON.stringify(process.env.SCAN_URL),
                'process.env.CACHE_READER_URL': JSON.stringify(process.env.CACHE_READER_URL),
                'process.env.CACHE_WRITER_URL': JSON.stringify(process.env.CACHE_WRITER_URL),
                'process.env.BACKEND_SWOPFI_URL': JSON.stringify(process.env.BACKEND_SWOPFI_URL),
                'process.env.DATA_SERVICE_URL': JSON.stringify(process.env.DATA_SERVICE_URL),
                'process.env.SWOP_EXCHANGE_URL': JSON.stringify(process.env.SWOP_EXCHANGE_URL),
                'process.env.DEPOSIT_WAVES_URL': JSON.stringify(process.env.DEPOSIT_WAVES_URL),
                'process.env.DEPOSIT_XTN_URL': JSON.stringify(process.env.DEPOSIT_XTN_URL),
                'process.env.DEPOSIT_USDT_URL': JSON.stringify(process.env.DEPOSIT_USDT_URL),
                'process.env.BUY_WAVES_URL': JSON.stringify(process.env.BUY_WAVES_URL),
                'process.env.BUY_EGGS_URL': JSON.stringify(process.env.BUY_EGGS_URL),
                'process.env.DUXPLORER_URL': JSON.stringify(process.env.DUXPLORER_URL),
                'process.env.RESERVE_DUXPLORER_URL': JSON.stringify(process.env.RESERVE_DUXPLORER_URL),
                'process.env.MORALIS_SERVER_URL': JSON.stringify(process.env.MORALIS_SERVER_URL),
                'process.env.MORALIS_APP_ID': JSON.stringify(process.env.MORALIS_APP_ID),
                'process.env.GMAPS_API_KEY': JSON.stringify(process.env.GMAPS_API_KEY),
                'process.env.IMAGES_SERVICE_URI': JSON.stringify(process.env.IMAGES_SERVICE_URI),
                'process.env.IMAGES_SERVICE_URL': JSON.stringify(process.env.IMAGES_SERVICE_URL),
                'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV),
                'process.env.GAME_SERVER_URL': JSON.stringify(process.env.GAME_SERVER_URL),
                'process.env.FARMING_CALCULATION_VALUE': JSON.stringify(process.env.FARMING_CALCULATION_VALUE),
            }),
        ]);

        return alias(customPaths)(webpackConfig);
    },
};
