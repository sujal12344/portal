import { model, Schema } from 'mongoose';

export interface FeatureFlags {
    id: string;
    feature: string;
    enabled: boolean;
}

const { Types } = Schema;

const featureFlagsSchema = new Schema<FeatureFlags>({
    id: { type: Types.String },
    feature: { type: Types.String, required: true },
    enabled: { type: Types.Boolean, required: true },
});

const FeatureFlagsModel = model<FeatureFlags>('FeatureFlags', featureFlagsSchema, 'feature-flags');

export default FeatureFlagsModel;
