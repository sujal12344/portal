import { model, Schema } from 'mongoose';

import type { IDuck } from '../../config/types';
import pointSchema from '../schemas/point';

export const duckSchema = new Schema<IDuck>({
    assetId: { type: Schema.Types.String, required: true, index: true },
    issueHeight: { type: Schema.Types.Number, required: true },
    issueTimestamp: { type: Schema.Types.Number, required: true },
    name: { type: Schema.Types.String, required: true, index: true },
    owner: { type: Schema.Types.String, required: true, index: true },
    assetOwner: { type: Schema.Types.String },
    rarity: { type: Schema.Types.Number, required: true, index: true },
    huntPower: { type: Schema.Types.Number, required: true, index: true },
    currentLocation: {
        type: pointSchema,
        required: true,
        index: '2dsphere',
    },
    nextLocation: { type: pointSchema },
    unlockRequestAt: { type: Schema.Types.Date, required: false },
    canBreed: { type: Schema.Types.Boolean, required: true },
    lastSeen: { type: Schema.Types.Number, required: true, index: true },
});

duckSchema.index({ currentLocation: '2dsphere' }, { name: 'currentLocation' });

const ducksCacheModel = model<IDuck>('DucksInHunt', duckSchema);

export default ducksCacheModel;
