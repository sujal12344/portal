import { model, Schema } from 'mongoose';

export interface LockedNft {
    assetId: string;
    dApp: string;
    lockedTill?: number | null;
    unlockedTill?: number | null;
}

const { Types } = Schema;

const lockedNftsSchema = new Schema<LockedNft>({
    assetId: { type: Types.String },
    dApp: { type: Types.String },
    lockedTill: Types.Number,
    unlockedTill: Types.Number,
});

lockedNftsSchema.index({ assetId: 1, dApp: 1 }, { unique: true, sparse: true });

const LockedNftsModel = model<LockedNft>('LockedNfts', lockedNftsSchema, 'locked-nfts');

export default LockedNftsModel;
