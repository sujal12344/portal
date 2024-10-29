import { FEATURE } from '../../constants';
import type { Feature, FeatureKey } from '../../types';
import getActiveFeatures from './getActiveFeatures';

const getActiveFeature = async (featureKey: FeatureKey): Promise<Feature> => {
    const featureId = FEATURE[featureKey];
    const activeFeatures = await getActiveFeatures();

    return activeFeatures.find(({ id }) => featureId === id) ?? { id: featureId, enabled: false };
};

export default getActiveFeature;
