import { model, Schema } from 'mongoose';

import type { NftName, NftType } from '../types';

export interface Nft {
    assetId: string;
    issueHeight: number;
    issuer: string;
    name: NftName;
    type: NftType;
    createdAt: Date;
    originTransactionId: string;
    cleaningCheckDate?: Date;
}

const { Types } = Schema;

const nftSchema = new Schema<Nft>({
    assetId: { type: Types.String, index: true, unique: true },
    issueHeight: Schema.Types.Number,
    issuer: { type: Schema.Types.String, index: true },
    type: { type: Schema.Types.String, index: true },
    name: { type: Schema.Types.String, index: true },
    createdAt: { type: Schema.Types.Date, index: true },
    originTransactionId: Schema.Types.String,
    cleaningCheckDate: { type: Schema.Types.Date, required: false },
});

const NftsModel = model<Nft>('NFT', nftSchema, 'nfts');

export default NftsModel;
