import { Schema } from 'mongoose';
import { cacheMongoose } from '../index';

export interface NftOwnership {
    assetId: string;
    owner: string;
}

const { Types } = Schema;

const NftOwnershipSchema = new Schema<NftOwnership>({
    assetId: { type: Types.String, index: true, unique: true },
    owner: { type: Schema.Types.String, index: true },
});

const NftOwnershipModel = cacheMongoose.model<NftOwnership>('NftOwnership', NftOwnershipSchema, 'nft-ownerships');

export default NftOwnershipModel;
