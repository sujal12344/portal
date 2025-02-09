import { model, Schema } from 'mongoose';

export interface ItemsBooster {
    name: string;
    value: number;
}

const { Types } = Schema;

const itemsBoosterSchema = new Schema<ItemsBooster>({
    name: { type: Types.String, index: true, unique: true },
    value: { type: Types.Number, index: true },
});

const ItemPropsModel = model<ItemsBooster>('ItemsBooster', itemsBoosterSchema, 'items-booster');

export default ItemPropsModel;
