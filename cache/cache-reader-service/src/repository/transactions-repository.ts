import { type TransactionDetails, TransactionDetailsModel } from '../../../cache-common/models';

const EXCLUDE = {
    '_id': false,
    '__v': false,
    'assetUpdates._id': false,
    'assetUpdates.after._id': false,
    'balanceUpdates._id': false,
    'dataEntryUpdates._id': false,
    'invoke._id': false,
    'invoke.payments._id': false,
    'invoke.subCalls._id': false,
    'invoke.subCalls.payments._id': false,
};

const transactionsRepository = {
    async getTransaction(txId: string): Promise<TransactionDetails | null> {
        return TransactionDetailsModel.findOne({ txId }, EXCLUDE).lean().exec();
    },

    async getTransactionExistence(txId: string): Promise<boolean> {
        const exist = await TransactionDetailsModel.exists({ txId }).lean().exec();

        return !!exist;
    },
};

export default transactionsRepository;
