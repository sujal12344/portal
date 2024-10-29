import { DucklingPropsModel, NftsModel, type DucklingsProps } from '../../../cache-common/models';

import type { LocalCacheDuckling } from '../types';

const ducklingsRepository = {
    getParents: async (assetId: string): Promise<string[]> => {
        const props = await DucklingPropsModel.findOne({ assetId }, { parents: true }).lean().exec();

        return props?.parents ?? [];
    },

    getUntilHeight: async (height: number): Promise<LocalCacheDuckling[]> => {
        return NftsModel.aggregate([
            { $match: { type: 'DUCKLING', issueHeight: { $lt: height } } },
            {
                $lookup: {
                    from: 'ducklings-props',
                    localField: 'assetId',
                    foreignField: 'assetId',
                    as: 'props',
                },
            },
            { $unwind: { path: '$props', preserveNullAndEmptyArrays: true } },
            { $sort: { 'props.issueNumber': -1 } },
            {
                $project: {
                    assetId: 1,
                    issueHeight: 1,
                    issuer: 1,
                    name: 1,
                    createdAt: 1,
                    grownByTx: '$props.grownByTx',
                },
            },
        ]).exec();
    },

    upsertProps: async (assetId: string, props: Partial<DucklingsProps>): Promise<void> => {
        await DucklingPropsModel.updateOne({ assetId }, { $set: { ...props, assetId } }, { upsert: true }).exec();
    },

    batchRemove: async (assetIds: string[]): Promise<void> => {
        await DucklingPropsModel.deleteMany({ assetId: { $in: assetIds } }).exec();
    },

    getAllDucklingsProps: async (filter): Promise<DucklingsProps[]> => {
        return DucklingPropsModel.find(filter).exec();
    },

    addCleaningCheck: async (assetIds: string[]): Promise<void> => {
        await DucklingPropsModel.updateMany(
            { assetId: { $in: assetIds } },
            { $set: { cleaningCheckDate: new Date() } },
        ).exec();
    },
};

export default ducklingsRepository;
