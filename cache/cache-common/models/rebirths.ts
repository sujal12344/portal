import { model, Schema } from 'mongoose';

import type { IRebirths } from '../types';

const rebirthsSchema = new Schema<IRebirths>({
    assetType: { type: Schema.Types.String, index: true, enum: ['TRTL', 'DUCK', 'CANI', 'FELI'] },
    assetId: { type: Schema.Types.String },
    timestamp: { type: Schema.Types.Date, index: true },
    issueHeight: { type: Schema.Types.Number },
    transactionId: { type: Schema.Types.String },
});

const RebirthsModel = model<IRebirths>('Rebirths', rebirthsSchema);

export default RebirthsModel;
