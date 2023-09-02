import {
    fetchCollectiveFarmAddresses,
    fetchCollectiveFarmLocked,
    fetchShareTokenDistribution,
    getEggsBalance,
    getWavesBalance,
} from '../services/node-services';
import { getShareTokensForCF } from '../services/collective-farm-services';
import sentryLoggerService, { SentryLoggingTags } from '../services/logger';
import localCache from '../services/local-cache';
import collectiveFarmsRepository from '../repositories/collectiveFarms';
import { blockchainCursor } from '../services/locator';

const syncAssetDistribution = async (currentHeight: number): Promise<void> => {
    try {
        for (const [farmShareAssetId, collectiveFarmAddress] of localCache.collectiveFarmByShareAssetId) {
            const distribution = await fetchShareTokenDistribution(farmShareAssetId, currentHeight);

            await collectiveFarmsRepository.setShareTokenDetails(collectiveFarmAddress, {
                totalLiquidity: Object.values(distribution).reduce((acc, balance) => acc + balance, 0),
                participants: Object.keys(distribution).length,
                distribution,
                shareAssetId: farmShareAssetId,
                eggBalance: await getEggsBalance(collectiveFarmAddress),
                wavesBalance: await getWavesBalance(collectiveFarmAddress),
                locked_investments: await fetchCollectiveFarmLocked(collectiveFarmAddress),
            });
        }
    } catch (e) {
        sentryLoggerService.captureException(e, {
            tags: { [SentryLoggingTags.gRPC]: true },
            extra: { message: `Error during syncAssetDistribution` },
        });
    }
};

const scheduleCollectiveFarmsUpdate = (): (() => void) => {
    const intervalId = setInterval(async () => {
        try {
            localCache.collectiveFarmAddresses = await fetchCollectiveFarmAddresses();
            const tokens = await getShareTokensForCF(localCache.collectiveFarmAddresses);
            tokens.forEach((collectiveFarm, tokenId) => {
                localCache.collectiveFarmByShareAssetId.set(tokenId, collectiveFarm);
            });

            await syncAssetDistribution(blockchainCursor.height);
        } catch (e) {
            sentryLoggerService.captureException(e, {
                extra: { message: `Cannot perform collective farms update` },
            });
        }
    }, 600_000);

    return () => clearInterval(intervalId);
};

const startCollectiveFarmsSync = async (): Promise<() => void> => {
    await syncAssetDistribution(blockchainCursor.height);

    return scheduleCollectiveFarmsUpdate();
};

export default startCollectiveFarmsSync;
