import { model, Schema } from 'mongoose';

import { TDuckLocation } from '../../config/types';
import pointSchema from '../schemas/point';

export const duckLocationSchema = new Schema<TDuckLocation>({
    duckId: { type: String, required: true },
    ownerAddress: { type: String, required: true },
    currentLocation: {
        type: pointSchema,
        required: true,
        index: '2dsphere',
    },
    direction: { type: Number, required: true },
    createdAt: { type: Schema.Types.Date, required: true },
    blockchainHeight: { type: Number, required: true },
    meta: { type: Schema.Types.Mixed, required: true },
});

const duckLocationModel = model<TDuckLocation>('DucksLocations', duckLocationSchema);

export default duckLocationModel;
