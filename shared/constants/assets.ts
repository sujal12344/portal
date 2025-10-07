import type { RecordByEnv } from '../types';
import { EGG_DECIMALS, WAVES_DECIMALS } from './common';

export type Assets = {
    EGG: string;
    OLD_EGG: string;
    STOLEN_EGG: string;
    SPICE: string;
    BTC: string;
    ETH: string;
    USDT: string;
    XTN: string;
    WAVES: string;
    PETE: string;
    STREET: string;
    FOMO: string;
    KOLKHOZ: string;
    TURTLE: string;
    LATAM: string;
    EGGPOINT: string;
    DUXPLORER: string;
    PUZZLE: string;
    UNIT0: string;
    TRANSITUM: string;
    TN: string;
};

export const ASSET: RecordByEnv<Assets> = {
    DEVELOPMENT: {
        OLD_EGG: '53bLXGQhnMxAoiWnza2SJQRp7hNQZVHnyrRziLmwdVjb',
        STOLEN_EGG: '',
        EGG: 'Ag7HEcF5ewbQ84uczdJ2DBG2LA2riks2DtchM2A222vM',
        SPICE: 'HU8e8oyixyYTD93kjmBfBejhNbRE2qacTzgEyjjTogk7',
        BTC: '8LQW8f7P5d5PZM7GtZEBgaqRPGSzS3DfPuiXrURJ4AJS',
        ETH: '474jTeYx2r2Va35794tCScAXWJG9hU2HcgxzMowaZUnu',
        USDT: '9wc3LXNA4TEBsXyKtoLE9mrbDD7WMHXvXrCjZvabLAsi',
        XTN: 'DG2xFkPdDwKUoBkzGAhQtLpSGzfXLiCYPEzeKH2Ad24p',
        WAVES: 'WAVES',
        PETE: 'CS4Md7Bub7fsVZft2cDbTmKeSi6UnYKQQLYnAukKzgST',
        STREET: 'BZwEiYViUJR1uBigfaX6CukijBqnNwCzfTNEoGDwyRJB',
        FOMO: '4YjKK22V4MMDjPh6HmF6nG7CQ6DrAxDzBaiikC4qyidQ',
        KOLKHOZ: '6aYkdeQtKXhZ2eyy9JpuLsFjjuXYSe7Tamdk49H2uzvU',
        TURTLE: 'DtdhNw3fQNFriXidkLaoU5uCQBa7MiahjyQzxqms7GHy',
        LATAM: '3pR8ATgoDzGC6NYMbxPgekGpyDRREKVTMhZB2w4762SZ',
        EGGPOINT: 'FNMf6j59bWuJVbeG3ScygjncusccrCcAEbXYtB7C9Rth',
        DUXPLORER: '45CYij99p2V8sdiRszj9oq5Z2E8GqbFmQ8MakUbaJ8Nw',
        PUZZLE: 'Cca5C1DNTnJaPCEJFViGxGFATXtaRsSAUNRtVcgSEuEt',
        UNIT0: 'DLNEWNp84wJuPMgKk1hQGLHxgormoukJJNjFRoV5n1j6',
        TRANSITUM: 'AyEHTerzp6LVDRB7Gj7wJDsGxRx3DDUqNA7LokCf564z',
        TN: 'DDbgwqvbAyiWTahPXcPECiYwAyw7wHy5FaK5Dg4PbDjN',
    },
    PRODUCTION: {
        OLD_EGG: 'JCGDtrVy64cCJ1wCKfCaiNQMnyYwii71TbE5QeAHfxgF',
        STOLEN_EGG: 'C1iWsKGqLwjHUndiQ7iXpdmPum9PeCDFfyXBdJJosDRS',
        EGG: '59muEkmqg3qLUkrwSD7L7ZYhVuoDuqkeono4FvDFHv84',
        SPICE: '6jsmMsMfpJWqxSGyxrkTvH5zZyaQd2P6VEY9fBz2T8FB',
        BTC: '8LQW8f7P5d5PZM7GtZEBgaqRPGSzS3DfPuiXrURJ4AJS',
        ETH: '474jTeYx2r2Va35794tCScAXWJG9hU2HcgxzMowaZUnu',
        USDT: '9wc3LXNA4TEBsXyKtoLE9mrbDD7WMHXvXrCjZvabLAsi',
        XTN: 'DG2xFkPdDwKUoBkzGAhQtLpSGzfXLiCYPEzeKH2Ad24p',
        WAVES: 'WAVES',
        PETE: 'GAzAEjApmjMYZKPzri2g2VUXNvTiQGF7KDYZFFsP3AEq',
        STREET: 'DAGQvqQg4F5YTQCQ5JFaVJdZEVoTvecuw2W9ybL5P1hR',
        FOMO: 'J4iWJS2kGmAqLC4dYFuHvmqXK1E6rBJaRTA6nd1VmFkj',
        KOLKHOZ: 'BwCk5zUMTuYtFFu3euo3g6Fwdk7TALrr5C8wvdzps8R5',
        TURTLE: '9mFbBseP3RSC2veLrBgiLJMXDjahwBiH44WnqMfdkgid',
        LATAM: '5JQ8yUY4vnB19s4bXSGVYsNEyA9Bag6jbMtVEgFHvYM7',
        EGGPOINT: '6pHc1PyBcXyS74eBEo95V3ecQvhAypL9RfsUUKtHDUq2',
        DUXPLORER: 'usUeJwSpvghP5FR6jE9X4fUJbgXyxXnAezSgbzoMA8K',
        PUZZLE: 'HEB8Qaw9xrWpWs8tHsiATYGBWDBtP2S7kcPALrMu43AS',
        UNIT0: 'GjwAHMjqWzYR4LgoNy91CxUKAGJN79h2hseZoae4nU8t',
        TRANSITUM: '5me6hu9NNYKG6MckfQPPEtqByMSPcWbvbKgMWC8Uejrm',
        TN: 'bPWkA3MNyEr1TuDchWgdpqJZhGhfPXj7dJdr3qiW2kD',
    },
    TEST: {
        OLD_EGG: '53bLXGQhnMxAoiWnza2SJQRp7hNQZVHnyrRziLmwdVjb',
        STOLEN_EGG: '',
        EGG: 'Ag7HEcF5ewbQ84uczdJ2DBG2LA2riks2DtchM2A222vM',
        SPICE: 'HU8e8oyixyYTD93kjmBfBejhNbRE2qacTzgEyjjTogk7',
        BTC: '8LQW8f7P5d5PZM7GtZEBgaqRPGSzS3DfPuiXrURJ4AJS',
        ETH: '474jTeYx2r2Va35794tCScAXWJG9hU2HcgxzMowaZUnu',
        USDT: '9wc3LXNA4TEBsXyKtoLE9mrbDD7WMHXvXrCjZvabLAsi',
        XTN: 'DG2xFkPdDwKUoBkzGAhQtLpSGzfXLiCYPEzeKH2Ad24p',
        WAVES: 'WAVES',
        PETE: 'CS4Md7Bub7fsVZft2cDbTmKeSi6UnYKQQLYnAukKzgST',
        STREET: 'BZwEiYViUJR1uBigfaX6CukijBqnNwCzfTNEoGDwyRJB',
        FOMO: '4YjKK22V4MMDjPh6HmF6nG7CQ6DrAxDzBaiikC4qyidQ',
        KOLKHOZ: '6aYkdeQtKXhZ2eyy9JpuLsFjjuXYSe7Tamdk49H2uzvU',
        TURTLE: 'DtdhNw3fQNFriXidkLaoU5uCQBa7MiahjyQzxqms7GHy',
        LATAM: '3pR8ATgoDzGC6NYMbxPgekGpyDRREKVTMhZB2w4762SZ',
        EGGPOINT: 'FNMf6j59bWuJVbeG3ScygjncusccrCcAEbXYtB7C9Rth',
        DUXPLORER: '45CYij99p2V8sdiRszj9oq5Z2E8GqbFmQ8MakUbaJ8Nw',
        PUZZLE: 'Cca5C1DNTnJaPCEJFViGxGFATXtaRsSAUNRtVcgSEuEt',
        UNIT0: 'DLNEWNp84wJuPMgKk1hQGLHxgormoukJJNjFRoV5n1j6',
        TRANSITUM: 'AyEHTerzp6LVDRB7Gj7wJDsGxRx3DDUqNA7LokCf564z',
        TN: 'DDbgwqvbAyiWTahPXcPECiYwAyw7wHy5FaK5Dg4PbDjN',
    },
};

export type EthereumAssets = {
    EGG: string;
    SPICE: string;
    UNIT0: string;
    WAVES: string;
    TRANSITUM: string;
    TN: string;
};

export const ETHEREUM_ASSETS: RecordByEnv<EthereumAssets> = {
    DEVELOPMENT: {
        EGG: '0x4800a3f84D36cba8bBAC898aCF12eAf7E63000b0',
        SPICE: '0x36BFBF4e1975268e9f8DD26089e74cB38d77334E',
        UNIT0: '',
        WAVES: '0x2c8b6bbE3e110282508036Dd5782776De98A84AB',
        TRANSITUM: '0x8A279E60B79C0B9b9b0d81c08fb7C46a121d9CB8',
        TN: '0x424C9777475946E7672D83414070B6415C200c1E',
    },
    PRODUCTION: {
        EGG: '0x3f496696aa4A55acc3b2EEaa433912d11b74452E',
        SPICE: '0x6E9C81Dc479Ef3a69B336F72a78f7427945Cc50b',
        UNIT0: '0x86962661059B0eee859f2869CBB1a780ee1a74E8',
        WAVES: '0x2c8b6bbe3e110282508036dd5782776de98a84ab',
        TRANSITUM: '',
        TN: '0x86962661059B0eee859f2869CBB1a780ee1a74E8',
    },
    TEST: {
        EGG: '0x4800a3f84D36cba8bBAC898aCF12eAf7E63000b0',
        SPICE: '0x36BFBF4e1975268e9f8DD26089e74cB38d77334E',
        UNIT0: '',
        WAVES: '0x2c8b6bbE3e110282508036Dd5782776De98A84AB',
        TRANSITUM: '0x8A279E60B79C0B9b9b0d81c08fb7C46a121d9CB8',
        TN: '0x424C9777475946E7672D83414070B6415C200c1E',
    },
};

export const DECIMAL: Record<keyof Assets, integer> = {
    EGG: EGG_DECIMALS,
    WAVES: WAVES_DECIMALS,
    SPICE: 1e8 as integer,
    BTC: 1e8 as integer,
    ETH: 1e8 as integer,
    STOLEN_EGG: EGG_DECIMALS,
    OLD_EGG: 1e2 as integer,
    USDT: 1e6 as integer,
    XTN: 1e6 as integer,
    PETE: 1e8 as integer,
    STREET: 1e8 as integer,
    FOMO: 1e8 as integer,
    KOLKHOZ: 1e8 as integer,
    TURTLE: 1e8 as integer,
    LATAM: 1e8 as integer,
    EGGPOINT: 1e8 as integer,
    DUXPLORER: 1e8 as integer,
    PUZZLE: 1e8 as integer,
    UNIT0: 1e8 as integer,
    TRANSITUM: 1e8 as integer,
    TN: 1e8 as integer,
};

export const ETH_DECIMALS: Record<keyof EthereumAssets, integer> = {
    EGG: 18 as integer,
    SPICE: 18 as integer,
    UNIT0: 18 as integer,
    WAVES: 8 as integer,
    TRANSITUM: 18 as integer,
    TN: 18 as integer,
};

export const PRD_ONLY_ETH_ASSETS = ['SPICE', 'UNIT0', 'WAVES', 'EGG', 'TN'];
