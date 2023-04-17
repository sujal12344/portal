import FeatureFlagModel from '../../models/mongo/feature-flags';
import type { FeatureFlag } from '../../models/mongo/feature-flags/types';
import { isFeatureActive } from './utils';

async function getActiveFeatures(): Promise<string[]>;
async function getActiveFeatures(params: { detailed: true }): Promise<Array<Omit<FeatureFlag, 'feature'>>>;
async function getActiveFeatures(params?: {
    detailed?: boolean;
}): Promise<string[] | Array<Omit<FeatureFlag, 'feature'>>> {
    const enabledFeatures = await FeatureFlagModel.find({ enabled: true }).lean();
    const activeFeatures = enabledFeatures.filter(isFeatureActive);

    if (params?.detailed === true) {
        return activeFeatures.map(({ id, enabled, since, until }) => ({ id, enabled, since, until }));
    }

    return activeFeatures.map(({ id }) => id);
}

export default getActiveFeatures;
