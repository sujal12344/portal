import { model, Schema } from 'mongoose';

import { IDuck } from '../../config/types';

export const huntDucksSchema = new Schema<IDuck>({
    assetId: { type: String, required: true, index: true },
    unlockRequestAt: { type: Schema.Types.Date, required: false },
});

const huntDucksModel = model<IDuck>('Hunt-Ducks', huntDucksSchema, 'hunt-ducks');

export default huntDucksModel;
