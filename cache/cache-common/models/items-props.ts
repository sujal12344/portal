import { model, Schema } from 'mongoose';

import type { ItemType } from '../types';

export interface ItemsProps {
    assetId: string;
    owner: string;
    type: ItemType;
    level: number;
    excluded: boolean;
    status: string;
    nftAssetId?: string;
    eggInvested: number;
    blacklisted: boolean;
}

const { Types } = Schema;

const itemPropsSchema = new Schema<ItemsProps>({
    assetId: { type: Types.String, index: true, unique: true },
    owner: { type: Types.String },
    type: { type: Types.String },
    level: { type: Types.Number },
    excluded: { type: Types.Boolean, default: false },
    status: { type: Types.String },
    nftAssetId: { type: Types.String },
    eggInvested: { type: Types.Number },
    blacklisted: { type: Types.Boolean, default: false },
});

const ItemPropsModel = model<ItemsProps>('ItemProps', itemPropsSchema, 'items-props');

export default ItemPropsModel;
