import FeatureFlagsModel from '../../../cache-common/models/feature-flags';

const flagsRepository = {
    getFlagStatus: async (feature: string) => {
        const flag = await FeatureFlagsModel.findOne({ feature }).exec();
        return flag && flag.enabled ? flag.enabled : false;
    },

    disableFlag: async (feature: string) => {
        await FeatureFlagsModel.updateOne({ feature }, { $set: { enabled: false } });
    },

    EnableFlag: async (feature: string) => {
        await FeatureFlagsModel.updateOne({ feature }, { $set: { enabled: true } });
    },
};

export default flagsRepository;
