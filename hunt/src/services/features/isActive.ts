import { FEATURE } from '../../constants';
import type { FeatureKey } from '../../types';
import getActiveFeatures from './getActiveFeatures';

const isActive = async (featureKey: FeatureKey): Promise<boolean> => {
    const featureId = FEATURE[featureKey];
    const activeFeatures = await getActiveFeatures();

    return activeFeatures.some(({ id }) => featureId === id);
};

export default isActive;
