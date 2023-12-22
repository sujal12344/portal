import { model, Schema } from 'mongoose';

import type { IShakeIt } from '../types';

const shakeItSchema = new Schema<IShakeIt>({
    assetType: { type: Schema.Types.String, index: true, enum: ['ART'] },
    assetId: { type: Schema.Types.String },
    timestamp: { type: Schema.Types.Date, index: true },
    issueHeight: { type: Schema.Types.Number },
    transactionId: { type: Schema.Types.String },
});

const shakeItModel = model<IShakeIt>('ShakeIt', shakeItSchema);

export default shakeItModel;
