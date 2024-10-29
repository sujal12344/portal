import { FEATURE, type FeatureID, type FeatureKey } from '$shared/constants';

import FeatureFlagModel from '../../models/mongo/feature-flags';
import { isFeatureActive } from './utils';

const areActive = async (featureKeys: FeatureKey[] | FeatureID[]): Promise<boolean[]> => {
    const featureIds = featureKeys.map((featureKey) => (featureKey in FEATURE ? FEATURE[featureKey] : featureKey));

    const features = await FeatureFlagModel.find({ id: { $in: featureIds } }).lean();

    return features.map(isFeatureActive);
};

export default areActive;
