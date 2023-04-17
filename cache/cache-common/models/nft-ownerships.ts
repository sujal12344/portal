import { model, Schema } from 'mongoose';

export interface NftOwnership {
    assetId: string;
    owner: string;
}

const { Types } = Schema;

const NftOwnershipSchema = new Schema<NftOwnership>({
    assetId: { type: Types.String, index: true, unique: true },
    owner: { type: Schema.Types.String, index: true },
});

const NftOwnershipModel = model<NftOwnership>('NftOwnership', NftOwnershipSchema, 'nft-ownerships');

export default NftOwnershipModel;
