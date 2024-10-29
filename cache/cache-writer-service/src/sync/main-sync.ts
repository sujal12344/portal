import { BlockchainUpdates, type BlockchainUpdated, type IUpdatesListener } from 'waves-grpc-services-client';

import { configService } from '../../../cache-common/ConfigService';

import { blockchainCursor } from '../services/locator';
import sentryLoggerService, { withDate } from '../services/logger';
import processDataEntries from './processors/data-entries-processor';
import processTransactions from './processors/transactions-processor';

const processUpdate = async (value: BlockchainUpdated): Promise<void> => {
    try {
        if (value.update !== 'append') {
            return;
        }
        const { append } = value;

        await Promise.all([processTransactions(append), processDataEntries(append.transaction_state_updates)]);
        console.log('main sync height process update', value.height);
        await blockchainCursor.setHeight(value.height);
    } catch (error) {
        console.log('Error on main sync height process update: ', value.height, error);
        sentryLoggerService.captureException(error, {
            extra: { message: `Error on transaction sync: ${value.height}` },
        });
    }
};

const buBuilder = BlockchainUpdates.builder()
    .label('MAIN')
    .buAddress(configService.getValue('GRPC_URL'))
    .logLevel('error')
    .logFormat(withDate)
    .onData(processUpdate);

const startMainCacheSync = async ({ from }: { from: number }): Promise<IUpdatesListener> => {
    return buBuilder
        .from(from - 3)
        .build()
        .start();
};

export default startMainCacheSync;
