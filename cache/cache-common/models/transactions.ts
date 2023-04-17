import { model, Schema } from 'mongoose';

import type { ITransactionData } from '../types';

const transactionSchema = new Schema<ITransactionData>({
    id: { type: String, required: true, index: true },
    timestamp: Number,
});

const TransactionModel = model<ITransactionData>('Transaction', transactionSchema, 'transactions');

export default TransactionModel;
