import { EServices } from './types';

export const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN ?? '7674739018:AAFjp3rGhXKTK6-nCVUxgyEP41DSSx66if8';
export const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID ?? '-1002579346714';
export const BLOCKCHAIN_HEIGHT_ENDPOINT =
    process.env.BLOCKCHAIN_HEIGHT_ENDPOINT ?? 'https://cluster.node.turtlenetwork.eu/blocks/height';

export const INTERVAL_MS = +process.env.INTERVAL_MS || 60000;

export const DOMAIN = process.env.DOMAIN ?? 'wavesducks.com';

export const BLOCK_SENSITIVITY = +process.env.BLOCK_SENSITIVITY || 2;

export const NODE_LAG_SENSITIVITY = +process.env.NODE_LAG_SENSITIVITY || 10;

export const NODES_TO_MONITOR = [
    {
        name: 'Mainnet Node',
        ourNode: 'https://cluster.node.turtlenetwork.eu/blocks/height',
        referenceNode: 'https://nodes.wavesnodes.com/blocks/height',
    },
    {
        name: 'Testnet Node',
        ourNode: 'https://testnet.node.blackturtle.eu/blocks/height',
        referenceNode: 'https://nodes-testnet.wavesnodes.com/blocks/height',
    },
];

export const SERVICES = [
    {
        name: EServices.Web,
        url: `https://${DOMAIN}/health`,
    },
    {
        name: EServices.Hunt,
        url: `https://hunt.${DOMAIN}/health`,
    },
    {
        name: EServices.Cache,
        url: `https://cache.${DOMAIN}/health`,
    },
    {
        name: EServices.CacheStaging,
        url: `https://cache.staging.${DOMAIN}/health`,
    },
];
