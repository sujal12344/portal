import type { FEATURE } from '../constants';

export type FeatureKey = keyof typeof FEATURE;
export type FeatureID = (typeof FEATURE)[keyof typeof FEATURE];
export type Feature = {
    id: FeatureID;
    since?: number;
    until?: number;
    enabled: boolean;
    androidVersion?: string;
    iosVersion?: string;
    webVersion?: string;
};
