import { model, Schema } from 'mongoose';

import type { IBreeding } from '../types';

const breedingsSchema = new Schema<IBreeding>({
    assetType: { type: Schema.Types.String, index: true, enum: ['TRTL', 'DUCK', 'CANI', 'FELI'] },
    asset1Id: { type: Schema.Types.String },
    asset2Id: { type: Schema.Types.String },
    timestamp: { type: Schema.Types.Date, index: true },
    issueHeight: { type: Schema.Types.Number },
    transactionId: { type: Schema.Types.String },
});

const BreedingsModel = model<IBreeding>('Breedings', breedingsSchema);

export default BreedingsModel;
