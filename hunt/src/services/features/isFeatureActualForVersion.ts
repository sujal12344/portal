import semverGte from 'semver/functions/gte';

import type { Feature } from '../../types';
import { isDevEnv } from '../../utils';

export const isFeatureActive = (feature?: Feature): boolean => {
    if (!feature) {
        return false;
    }

    const { enabled, since, until } = feature;

    return enabled && (!since || since <= Date.now()) && (!until || until >= Date.now());
};

const isFeatureActualForVersion = (
    feature: Feature,
    { appVersion, platform }: { appVersion?: string; platform?: string },
): boolean => {
    if (isDevEnv() && isFeatureActive(feature)) {
        return true;
    }
    if (!isFeatureActive(feature) || !appVersion) {
        return false;
    }
    const { iosVersion, webVersion, androidVersion } = feature;

    if (platform === 'browser' && webVersion) {
        return semverGte(webVersion, appVersion);
    }

    if (platform?.includes('android') && androidVersion && feature.androidVersion) {
        return semverGte(feature.androidVersion, appVersion);
    }

    if (platform?.includes('ios') && iosVersion && feature.iosVersion) {
        return semverGte(feature.iosVersion, appVersion);
    }

    return false;
};

export default isFeatureActualForVersion;
