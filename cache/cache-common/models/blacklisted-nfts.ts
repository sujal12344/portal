import { model, Schema } from 'mongoose';

export interface BlacklistedNft {
    assetId: string;
    newNftAssetId: string;
}

const { Types } = Schema;

const BlacklistedNftsSchema = new Schema<BlacklistedNft>({
    assetId: { type: Types.String, index: true, unique: true },
    newNftAssetId: { type: Types.String, index: true, unique: true },
});

const BlacklistedNftsModel = model<BlacklistedNft>('BlacklistedNfts', BlacklistedNftsSchema, 'blacklisted-nfts');

export default BlacklistedNftsModel;
