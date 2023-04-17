import { model, Schema } from 'mongoose';

import type { TUserLocation } from '../../config/types';
import pointSchema from '../schemas/point';

const userLocationSchema = new Schema<TUserLocation>({
    address: { type: String, required: true },
    signature: { type: String, required: true, index: false },
    deviceId: { type: String, required: true, index: true },
    location: {
        type: pointSchema,
        required: true,
        index: '2dsphere',
    },
    distanceFromLast: { type: Number, required: true },
    speed: { type: Number, required: true },
    meta: {
        speed30m: { type: Schema.Types.Number, required: false, index: true, sparse: true },
    },
    createdAt: { type: Schema.Types.Date, required: true, index: true },
});

userLocationSchema.index({ 'meta.speed30m': 1 }, { sparse: true });
userLocationSchema.index({ address: 1, createdAt: -1 });

const userLocationModel = model<TUserLocation>('UsersLocations', userLocationSchema);

export default userLocationModel;
