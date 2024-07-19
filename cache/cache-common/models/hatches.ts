import { model, Schema } from 'mongoose';

import type { IHatches } from '../types';

const hatchesSchema = new Schema<IHatches>({
    assetType: { type: Schema.Types.String, index: true, enum: ['TRTL', 'DUCK', 'CANI', 'FELI'] },
    assetId: { type: Schema.Types.String },
    timestamp: { type: Schema.Types.Date, index: true },
    issueHeight: { type: Schema.Types.Number },
    transactionId: { type: Schema.Types.String },
});

const HatchesModel = model<IHatches>('Hatches', hatchesSchema);

export default HatchesModel;
