import { TransactionDetailsModel, TransactionModel } from '../../../cache-common/models';
import type { ITransactionData } from '../../../cache-common/types';

import type { ParsedTransaction } from '../types';

const transactionsRepository = {
    add: async (transactions: ITransactionData[]): Promise<void> => {
        await TransactionModel.insertMany(transactions);
    },

    upsertDetails: async (transaction: ParsedTransaction): Promise<void> => {
        await TransactionDetailsModel.updateOne(
            { txId: transaction.id },
            {
                $set: {
                    txId: transaction.id,
                    type: transaction.type,
                    sender: transaction.sender,
                    timestamp: transaction.timestamp,
                    assetUpdates: transaction.stateUpdates.assets,
                    balanceUpdates: transaction.stateUpdates.balances,
                    dataEntryUpdates: transaction.stateUpdates.dataEntries,
                    height: transaction.height,
                    invoke: transaction.invokeMethod,
                },
            },
            { upsert: true },
        ).exec();
    },
};

export default transactionsRepository;
