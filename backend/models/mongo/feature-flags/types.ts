export type FeatureFlag = {
    id: string;
    feature: string;
    since?: number;
    until?: number;
    enabled: boolean;
    androidVersion?: string;
    iosVersion?: string;
    webVersion?: string;
};
