import { model, Schema } from 'mongoose';

import { IDuck, WithUsedKey } from '../../config/types';

const NYCDuckSchema = new Schema<IDuck & WithUsedKey>({
    assetId: { type: String, required: true, index: true },
    name: { type: String, required: true, index: true },
    canBreed: { type: Boolean, required: false },
    used: { type: Boolean, required: false },
});

const NYCDucksDucksModel = model<IDuck & WithUsedKey>('nyc-marketing-ducks', NYCDuckSchema);

export default NYCDucksDucksModel;
