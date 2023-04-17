import { FEATURE, type FeatureKey } from '$shared/constants';

import { isFeatureActiveLocally } from '$/browser/features';

import getActiveFeatures from './getActiveFeatures';

const isActive = async (featureKey: FeatureKey): Promise<boolean> => {
    if (isFeatureActiveLocally(featureKey)) {
        return true;
    }

    const featureId = FEATURE[featureKey];
    const activeFeatures = await getActiveFeatures();

    return activeFeatures.some((feature) => featureId === feature);
};

export default isActive;
