import { Schema } from 'mongoose';

import type { OpenseaMapping } from './types';
import { cacheMongoose } from '../index';

const { Types } = Schema;

const OpenseaMappingSchema = new Schema<OpenseaMapping>({
    duckId: { type: Types.String, index: true, unique: true },
    ethTokenId: { type: Types.Number, index: true, unique: true },
});

const openseaMappingsModel = cacheMongoose.model<OpenseaMapping>(
    'OpenseaMapping',
    OpenseaMappingSchema,
    'opensea-mappings',
);

export default openseaMappingsModel;
