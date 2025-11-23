import type { BlockchainUpdated } from 'waves-grpc-services-client';

import { configService } from '../../../cache-common/ConfigService';
import { GrpcFailoverManager } from './grpc-failover';
import { convertTransactions } from '../domain/converters';
import { nftsBlockchainCursor } from '../services/locator';
import sentryLoggerService, { withDate } from '../services/logger';
import processBoosters from './processors/boosters-processor';
import processBreeding from './processors/breeding-processor';
import processHatches from './processors/hatches-processor';
import processNftAuctions from './processors/nft-auctions-processor';
import processNftConnections from './processors/nft-connections-processor';
import processNftLocks from './processors/nft-locking-processor';
import processNfts from './processors/nft-processor';
import processNftTransfers from './processors/nft-transfer-processor';
import processNftsUpdate from './processors/nft-update-processor';
import processCraftNft from './processors/crafting-items-processors';
import processRebirths from './processors/rebirths-processor';
import processRental from './processors/rental-processor';
import processShakeIt from './processors/shakeIt-processor';
import processItemsFpBoost from './processors/processItemFpBoost';
import processTransactionData from './processors/transaction-data-processor';
import processNftsClaim from './processors/nft-claim-processor';

const processUpdate = async (value: BlockchainUpdated): Promise<void> => {
    if (value.update === 'append') {
        const startTime = Date.now();

        try {
            const { transactions } = convertTransactions(value);

            // Critical path: Only processNfts blocks height advancement
            await processNfts(transactions);

            // Advance height immediately after critical processing
            await nftsBlockchainCursor.setHeight(value.height);

            const criticalDuration = Date.now() - startTime;
            console.log(`nft height process update ${value.height} (critical: ${criticalDuration}ms)`);

            // Background processing: Don't block next blocks if these fail or are slow
            Promise.all([
                processNftLocks(transactions),
                processNftAuctions(transactions),
                processNftTransfers(transactions),
                processNftConnections(transactions),
                processTransactionData(transactions),
                processRental(transactions),
                processBreeding(transactions),
                processHatches(transactions),
                processRebirths(transactions),
                processShakeIt(transactions),
                processBoosters(transactions),
                processNftsUpdate(transactions),
                processCraftNft(transactions),
                processItemsFpBoost(transactions),
                processNftsClaim(transactions),
            ])
                .catch((error) => {
                    console.error(`[NFT BACKGROUND] Error processing height ${value.height}:`, error);
                    sentryLoggerService.captureException(error, {
                        extra: { message: `NFT background processor error: ${value.height}` },
                    });
                })
                .then(() => {
                    const totalDuration = Date.now() - startTime;
                    if (totalDuration > 3000) {
                        console.warn(
                            `[NFT] Slow block ${value.height}: total ${totalDuration}ms (critical: ${criticalDuration}ms)`,
                        );
                    }
                });
        } catch (error) {
            console.log('Error on nft sync critical path: ', value.height, error);
            sentryLoggerService.captureException(error, {
                extra: { message: `NFT critical path error: ${value.height}` },
            });
        }
    }
};

const failoverManager = new GrpcFailoverManager({
    label: 'NFT',
    urls: configService.getGrpcUrls(),
    logLevel: 'error',
    logFormat: withDate,
    onData: processUpdate,
    heartbeatTimeoutMs: process.env.GRPC_HEARTBEAT_TIMEOUT_MS
        ? parseInt(process.env.GRPC_HEARTBEAT_TIMEOUT_MS)
        : 120000,
    firstDataTimeoutMs: process.env.GRPC_FIRST_DATA_TIMEOUT_MS
        ? parseInt(process.env.GRPC_FIRST_DATA_TIMEOUT_MS)
        : 60000,
});

export const startNftsSync = ({ from }: { from: number }) => {
    return failoverManager.start(from);
};
