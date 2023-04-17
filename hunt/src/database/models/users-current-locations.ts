import { model, Schema } from 'mongoose';

import type { TUserLocation } from '../../config/types';
import pointSchema from '../schemas/point';

const userCurrentLocationSchema = new Schema<TUserLocation>({
    address: { type: String, required: true, index: true },
    signature: { type: String, required: true, index: false },
    deviceId: { type: String, required: true, index: true },
    location: {
        type: pointSchema,
        required: true,
    },
    distanceFromLast: { type: Number, required: true },
    speed: { type: Number, required: true },
    createdAt: { type: Schema.Types.Date, required: true, index: true },
});

userCurrentLocationSchema.index({ address: 1, deviceId: 1 }, { unique: true });

const UserCurrentLocationModel = model<TUserLocation>(
    'UserCurrentLocation',
    userCurrentLocationSchema,
    'users-current-locations',
);

export default UserCurrentLocationModel;
