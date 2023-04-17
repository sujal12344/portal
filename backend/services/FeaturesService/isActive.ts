import { FEATURE, type FeatureKey, type FeatureID } from '$shared/constants';

import FeatureFlagModel from '../../models/mongo/feature-flags';
import { isFeatureActive } from './utils';

const isActive = async (featureKey: FeatureKey | FeatureID): Promise<boolean> => {
    const featureId = featureKey in FEATURE ? FEATURE[featureKey] : featureKey;

    const feature = await FeatureFlagModel.findOne({ id: featureId }).lean();

    return isFeatureActive(feature);
};

export default isActive;
