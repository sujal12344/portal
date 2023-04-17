import { model, Schema } from 'mongoose';

import { TDuckLocation } from '../../config/types';
import pointSchema from '../schemas/point';

export const duckTempLocationSchema = new Schema<TDuckLocation>({
    duckId: { type: String, required: true, index: true, unique: true },
    ownerAddress: { type: String, required: true, index: true },
    ownerLocation: {
        type: pointSchema,
        required: true,
        index: '2dsphere',
    },
    currentLocation: {
        type: pointSchema,
        required: true,
        index: '2dsphere',
    },
    nextLocation: {
        type: pointSchema,
        required: true,
        index: '2dsphere',
    },
    direction: { type: Number, required: true },
    createdAt: { type: Schema.Types.Date, required: true },
    blockchainHeight: { type: Number, required: true },
    meta: { type: Schema.Types.Mixed, required: true },
});

const duckTempLocationModel = model<TDuckLocation>('DuckTempLocation', duckTempLocationSchema, 'ducks-temp-locations');

export default duckTempLocationModel;
