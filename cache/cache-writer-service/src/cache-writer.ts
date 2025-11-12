import connectMongoose from '../../cache-common/mongo-service';

import { log } from './services/logger';
import startSync from './sync';
import { blockchainCursor, nftsBlockchainCursor, txsBlockchainCursor } from './services/locator';

process.on('unhandledRejection', (reason, p) => {
    // @ts-expect-error auto-switched from ts-ignore
    log('Unhandled Rejection at: Promise', p, 'reason:', reason, 'stack', reason.stack);
});

// Graceful shutdown to flush pending writes
const gracefulShutdown = async (signal: string) => {
    console.log(`${signal} received, flushing pending writes...`);

    try {
        await Promise.all([blockchainCursor.flush(), nftsBlockchainCursor.flush(), txsBlockchainCursor.flush()]);
        console.log('All pending writes flushed successfully');
    } catch (error) {
        console.error('Error during graceful shutdown:', error);
    }

    process.exit(0);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

connectMongoose().then(startSync);
