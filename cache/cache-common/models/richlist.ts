import { model, Schema } from 'mongoose';

export interface RichlistProps {
    address: string;
    excluded: boolean;
}

const richlistSchema = new Schema<RichlistProps>({
    address: { type: Schema.Types.String, require: true },
    excluded: { type: Schema.Types.Boolean, required: true },
});

const RichlistModel = model<RichlistProps>('Richlist', richlistSchema, 'richlist');

export default RichlistModel;
