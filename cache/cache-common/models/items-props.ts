import { model, Schema } from 'mongoose';

import type { ItemType } from '../types';

export interface ItemsProps {
    assetId: string;
    type: ItemType;
    level?: number;
    excluded: boolean;
}

const { Types } = Schema;

const itemPropsSchema = new Schema<ItemsProps>({
    assetId: { type: Types.String, index: true, unique: true },
    type: { type: Types.String },
    level: { type: Types.Number },
    excluded: { type: Types.Boolean, default: false },
});

const ItemPropsModel = model<ItemsProps>('ItemProps', itemPropsSchema, 'items-props');

export default ItemPropsModel;
