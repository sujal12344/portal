import type { BlockchainUpdated } from 'waves-grpc-services-client';

import { configService } from '../../../cache-common/ConfigService';
import { GrpcFailoverManager } from './grpc-failover';
import { convertTransactions } from '../domain/converters';
import { txsBlockchainCursor } from '../services/locator';
import sentryLoggerService, { withDate } from '../services/logger';
import processTransactionsDetails from './processors/transactions-details-processor';

const processUpdate = async (value: BlockchainUpdated): Promise<void> => {
    if (value.update !== 'append') {
        return;
    }

    const startTime = Date.now();

    try {
        const { transactions } = convertTransactions(value);
        await Promise.all([processTransactionsDetails(transactions)]);
        await txsBlockchainCursor.setHeight(value.height);

        const duration = Date.now() - startTime;
        console.log(`tx height process update ${value.height} (${duration}ms)`);

        if (duration > 3000) {
            console.warn(`[TXS] Slow block ${value.height}: ${duration}ms`);
        }
    } catch (error) {
        console.log('Error on transaction sync: ', value.height, error);
        sentryLoggerService.captureException(error, {
            extra: { message: `Error on transaction sync: ${value.height}` },
        });
    }
};

const failoverManager = new GrpcFailoverManager({
    label: 'TXS',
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

const startTransactionsSync = async ({ from }: { from: number }) => {
    return failoverManager.start(from);
};

export default startTransactionsSync;
