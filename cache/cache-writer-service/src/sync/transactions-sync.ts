import { BlockchainUpdates, type BlockchainUpdated } from 'waves-grpc-services-client';

import { withDate } from '../services/logger';
import { txsBlockchainCursor } from '../services/locator';
import { convertTransactions } from '../domain/converters';
import processTransactionsDetails from './processors/transactions-details-processor';
import { configService } from '../../../cache-common/ConfigService';

const processUpdate = async (value: BlockchainUpdated): Promise<void> => {
    if (value.update === 'append') {
        const { transactions } = convertTransactions(value);

        await Promise.all([processTransactionsDetails(transactions)]);

        await txsBlockchainCursor.setHeight(value.height);
        console.log('tx height process update', value.height);
    }
};

const buBuilder = BlockchainUpdates.builder()
    .label('TXS')
    .buAddress(configService.getValue('GRPC_URL'))
    .logLevel('error')
    .logFormat(withDate)
    .onData(processUpdate);

const startTransactionsSync = async ({ from }: { from: number }) => {
    return buBuilder.from(from).build().start();
};

export default startTransactionsSync;
