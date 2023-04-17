import type { FeatureFlag } from '../../models/mongo/feature-flags/types';

export const isFeatureActive = (feature?: FeatureFlag): boolean => {
    if (!feature) {
        return false;
    }

    const { enabled, since, until } = feature;

    return enabled && (!since || since <= Date.now()) && (!until || until >= Date.now());
};
