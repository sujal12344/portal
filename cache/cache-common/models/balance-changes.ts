import { model, Schema } from 'mongoose';

import type { ITransactionData } from '../types';

const balanceChangeSchema = new Schema<ITransactionData>({});

const BalanceChangeModel = model<ITransactionData>('BalanceChange', balanceChangeSchema, 'balance-changes');

export default BalanceChangeModel;
