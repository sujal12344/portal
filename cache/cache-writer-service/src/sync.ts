import { AccountsApiFailover } from './sync/grpc-api-failover';

import { configService } from '../../cache-common/ConfigService';
import { FIRST_DUCKS_BLOCK, FIRST_EGG_BLOCK } from './constants';
import CaninesAchievementsProcessor from './services/achievements/CaninesAchievementsProcessor';
import DucksAchievementsProcessor from './services/achievements/DucksAchievementsProcessor';
import FelinesAchievementsProcessor from './services/achievements/FelinesAchievementsProcessor';
import MutantsAchievementsProcessor from './services/achievements/MutantsAchievementsProcessor';
import TurtlesAchievementsProcessor from './services/achievements/TurtleAchievementsProcessor';
import DucklingsProcessor from './services/ducklings/DucklingsProcessor';
import localCache from './services/local-cache';
import { blockchainCursor, nftsBlockchainCursor, txsBlockchainCursor } from './services/locator';
import { log, withDate } from './services/logger';
import { setupLocks } from './services/nft-services';
import { fetchBlockchainHeight } from './services/node-services';
import startCollectiveFarmsSync from './sync/collective-farms-sync';
import startDataStateSync from './sync/data-state-sync';
import startMainCacheSync from './sync/main-sync';
import { startNftsSync } from './sync/nfts-sync';
import startTransactionsSync from './sync/transactions-sync';
import EaglesAchievementsProcessor from './services/achievements/EaglesAchievementsProcessor';

const ducksAchievementsProcessor = DucksAchievementsProcessor.getInstance();
const turtlesAchievementsProcessor = TurtlesAchievementsProcessor.getInstance();
const caninesAchievementsProcessor = CaninesAchievementsProcessor.getInstance();
const felinesAchievementsProcessor = FelinesAchievementsProcessor.getInstance();
const mutantsAchievementsProcessor = MutantsAchievementsProcessor.getInstance();
const eaglesAchievementsProcessor = EaglesAchievementsProcessor.getInstance();
const ducklingsProcessor = DucklingsProcessor.getInstance();
const recoveryBlocksCount = 0;

const startSync = async (): Promise<void> => {
    const accountsApi = new AccountsApiFailover({
        label: 'ACCOUNTS',
        urls: configService.getGrpcUrls(),
        logLevel: 'error',
        logFormat: withDate,
        requestTimeoutMs: process.env.GRPC_REQUEST_TIMEOUT_MS
            ? parseInt(process.env.GRPC_REQUEST_TIMEOUT_MS, 10)
            : 10000,
        endpointCooldownMs: process.env.GRPC_ENDPOINT_COOLDOWN_MS
            ? parseInt(process.env.GRPC_ENDPOINT_COOLDOWN_MS, 10)
            : 300000,
        maxAttempts: 6,
    });
    log('AccountsApi URLs', configService.getGrpcUrls().join(', '));

    const [currentHeight, currentNftHeight, currentTxHeight] = await Promise.all([
        blockchainCursor.setup({ getDefaultHeight: async () => (await fetchBlockchainHeight()) - 3 }),
        nftsBlockchainCursor.setup({ getDefaultHeight: () => FIRST_DUCKS_BLOCK }),
        txsBlockchainCursor.setup({ getDefaultHeight: () => FIRST_EGG_BLOCK }),
    ]);

    await localCache.setup();
    await Promise.all([
        ducksAchievementsProcessor.setup({ currentHeight: currentNftHeight }),
        turtlesAchievementsProcessor.setup({ currentHeight: currentNftHeight }),
        caninesAchievementsProcessor.setup({ currentHeight: currentNftHeight }),
        felinesAchievementsProcessor.setup({ currentHeight: currentNftHeight }),
        mutantsAchievementsProcessor.setup({ currentHeight: currentNftHeight }),
        eaglesAchievementsProcessor.setup({ currentHeight: currentNftHeight }),
    ]);
    await Promise.all([
        ducklingsProcessor.setup({ currentHeight: currentNftHeight }),
        setupLocks({ currentHeight: currentNftHeight }),
    ]);
    const addressesToCache = [...localCache.dAppsToCache, ...localCache.collectiveFarmAddresses];

    log('Setup success');

    await Promise.all([
        startMainCacheSync({ from: currentHeight - recoveryBlocksCount }),
        startNftsSync({ from: currentNftHeight - recoveryBlocksCount }),
        startTransactionsSync({ from: currentTxHeight - recoveryBlocksCount }),
    ]);

    await Promise.all([startCollectiveFarmsSync(), startDataStateSync(accountsApi, addressesToCache)]);
};

export default startSync;
