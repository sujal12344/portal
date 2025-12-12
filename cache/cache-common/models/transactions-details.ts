import { model, Schema } from 'mongoose';

import type {
    Amount,
    AssetDetails,
    AssetStateUpdate,
    BalanceUpdate,
    DataEntryUpdate,
    InvokeArgument,
    SubCall,
} from '../types';

export interface InvokeDetails {
    dApp: string;
    functionName: string;
    args: InvokeArgument[];
    payments: Amount[];
    subCalls: SubCall[];
}

export interface TransactionDetails {
    txId: string;
    type: string;
    sender: string;
    invoke?: InvokeDetails;
    assetUpdates: AssetStateUpdate[];
    balanceUpdates: BalanceUpdate[];
    dataEntryUpdates: DataEntryUpdate[];
    timestamp: Date;
    height: number;
}

const { Types } = Schema;

const amountSchema = new Schema<Amount>({
    assetId: { type: Types.String, index: true, sparse: true, default: 'WAVES' },
    amount: Types.String,
});

const subCallSchema = new Schema<SubCall>({
    dApp: { type: Types.String, index: true },
    args: [{ type: Types.Mixed }],
    functionName: { type: Types.String, index: true },
    payments: [amountSchema],
});

const invokeDetailsSchema = new Schema<InvokeDetails>({
    dApp: { type: Types.String, index: true },
    args: [{ type: Types.Mixed }],
    functionName: { type: Types.String, index: true },
    payments: [amountSchema],
    subCalls: [subCallSchema],
});

const assetDetailsSchema = new Schema<AssetDetails>({
    assetId: Types.String,
    issuer: Types.String,
    name: Types.String,
    lastUpdatedHeight: Types.Number,
    decimals: Types.Number,
    volume: Types.Number,
    description: Types.String,
    nft: Types.Boolean,
});

const assetUpdateSchema = new Schema<AssetStateUpdate>({
    after: { type: assetDetailsSchema, required: false },
    before: { type: assetDetailsSchema, required: false },
});

const balanceUpdateSchema = new Schema<BalanceUpdate>({
    address: { type: Types.String, index: true },
    assetId: { type: Types.String, index: true, sparse: true, default: 'WAVES' },
    after: Types.Number,
    before: Types.Number,
});

const dataEntryUpdateSchema = new Schema<DataEntryUpdate>({
    address: { type: Types.String, index: true },
    key: { type: Types.String, index: true },
    value: Types.Mixed,
    oldValue: Types.Mixed,
});

const transactionDetailsSchema = new Schema<TransactionDetails>({
    txId: { type: Types.String, unique: true, index: true },
    type: { type: Types.String, index: true },
    sender: { type: Types.String, index: true },
    invoke: { type: invokeDetailsSchema, required: false },
    assetUpdates: [assetUpdateSchema],
    balanceUpdates: [balanceUpdateSchema],
    dataEntryUpdates: [dataEntryUpdateSchema],
    timestamp: { type: Types.Date, index: true },
    height: { type: Types.Number, index: true },
});

// Compound index for NFT creation query performance
transactionDetailsSchema.index({ 'invoke.functionName': 1, 'sender': 1, 'invoke.dApp': 1 });
transactionDetailsSchema.index({ 'timestamp': -1, 'invoke.functionName': 1 });

const TransactionDetailsModel = model<TransactionDetails>(
    'TransactionDetails',
    transactionDetailsSchema,
    'transactions-details',
);

export default TransactionDetailsModel;
