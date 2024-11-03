import { model, Schema } from 'mongoose';
import { NftName } from '../types';

interface Item {
    assetId: string;
    name: NftName;
}

export interface MergedItems {
    burned: Item[];
    created: Item;
    createdBy: addressId;
    mergedAt: Date;
}

const { Types } = Schema;

const mergedItemsSchema = new Schema<MergedItems>({
    burned: [
        {
            assetId: { type: Types.String, required: true },
            name: { type: Types.String, required: true },
        },
    ],
    created: {
        assetId: { type: Types.String, required: true },
        name: { type: Types.String, required: true },
    },
    createdBy: { type: Types.String, required: true },
    mergedAt: { type: Types.Date, required: true },
});

const MergedItemsModel = model<MergedItems>('MergedItems', mergedItemsSchema, 'merged-items');

export default MergedItemsModel;
