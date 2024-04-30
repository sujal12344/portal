import { model, Schema } from 'mongoose';
const { Types } = Schema;

export interface RichList {
    address: string;
    excluded: boolean;
}

const richListSchema = new Schema<RichList>({
    address: { type: Types.String, index: true, unique: true },
    excluded: { type: Types.Boolean, default: false },
});

const RichListModel = model<RichList>('RichList', richListSchema, 'richlist');

export default RichListModel;
