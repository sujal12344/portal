import { NftName } from '$shared/types';
import { Schema } from 'mongoose';

import { cacheMongoose } from '../index';

export type ItemType = 'MANTLE' | 'ARTEFACT' | 'ACCESS' | 'PETE';
export type NftType = ItemType | 'DUCK' | 'DUCKLING' | 'TRTL' | 'CANI' | 'FELI';

export interface Nft {
    assetId: string;
    issueHeight: number;
    issuer: string;
    name: NftName;
    type: NftType;
    createdAt: Date;
    originTransactionId: string;
}
export type assetIdData = {
    assetId: string;
};
const { Types } = Schema;

const nftSchema = new Schema<Nft>({
    assetId: { type: Types.String, index: true, unique: true },
    issueHeight: Schema.Types.Number,
    issuer: { type: Schema.Types.String, index: true },
    type: { type: Schema.Types.String, index: true },
    name: { type: Schema.Types.String, index: true },
    createdAt: { type: Schema.Types.Date, index: true },
    originTransactionId: Schema.Types.String,
});

const NftsModel = cacheMongoose.model<Nft>('NFT', nftSchema, 'nfts');

export default NftsModel;
