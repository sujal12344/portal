import type { BlockchainUpdated, IUpdatesListener } from 'waves-grpc-services-client';

import { configService } from '../../../cache-common/ConfigService';

import { blockchainCursor } from '../services/locator';
import sentryLoggerService, { withDate } from '../services/logger';
import processDataEntries from './processors/data-entries-processor';
import processTransactions from './processors/transactions-processor';
import { GrpcFailoverManager } from './grpc-failover';

const processUpdate = async (value: BlockchainUpdated): Promise<void> => {
    if (value.update !== 'append') {
        return;
    }

    const startTime = Date.now();
    const { append } = value;

    try {
        await Promise.all([processTransactions(append), processDataEntries(append.transaction_state_updates)]);
        await blockchainCursor.setHeight(value.height);
        const duration = Date.now() - startTime;
        console.log(`main sync height process update ${value.height} (${duration}ms)`);

        if (duration > 3000) {
            console.warn(`[MAIN] Slow block ${value.height}: ${duration}ms`);
        }
    } catch (error) {
        console.log('Error on main sync height process update: ', value.height, error);
        sentryLoggerService.captureException(error, {
            extra: { message: `Error on transaction sync: ${value.height}` },
        });
    }
};

const failoverManager = new GrpcFailoverManager({
    label: 'MAIN',
    urls: configService.getGrpcUrls(),
    logLevel: 'error',
    logFormat: withDate,
    onData: processUpdate,
    // Safer defaults: 120s heartbeat, 60s first data timeout
    heartbeatTimeoutMs: process.env.GRPC_HEARTBEAT_TIMEOUT_MS
        ? parseInt(process.env.GRPC_HEARTBEAT_TIMEOUT_MS)
        : 120000,
    firstDataTimeoutMs: process.env.GRPC_FIRST_DATA_TIMEOUT_MS
        ? parseInt(process.env.GRPC_FIRST_DATA_TIMEOUT_MS)
        : 60000,
});

const startMainCacheSync = async ({ from }: { from: number }): Promise<IUpdatesListener> => {
    return failoverManager.start(from - 3);
};

export default startMainCacheSync;
