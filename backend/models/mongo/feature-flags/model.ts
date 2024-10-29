import { Schema } from 'mongoose';

import { cacheMongoose } from '../index';
import type { FeatureFlag } from './types';

const { Types } = Schema;

const featureFlagSchema = new Schema<FeatureFlag>({
    id: { type: Types.String, index: true, unique: true },
    feature: { type: Types.String, unique: true },
    since: Types.Date,
    until: Types.Date,
    enabled: Types.Boolean,
    androidVersion: { type: Types.String, default: '1.0.0' },
    iosVersion: { type: Types.String, default: '1.0.0' },
    webVersion: { type: Types.String, default: '1.0.0' },
});

const FeatureFlagModel = cacheMongoose.model<FeatureFlag>('FeatureFlag', featureFlagSchema, 'feature-flags');

export default FeatureFlagModel;
