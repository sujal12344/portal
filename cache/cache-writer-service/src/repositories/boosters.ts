import { BoostersModel, type Booster } from '../../../cache-common/models';

const boosterRepository = {
    saveBooster: ({ assetId, issueHeight, createdAt, owner, name, originTransactionId }: Partial<Booster>) => {
        return BoostersModel.updateOne(
            { assetId },
            {
                $set: {
                    assetId,
                    issueHeight,
                    createdAt,
                    owner,
                    name,
                    originTransactionId,
                },
            },
            { upsert: true },
        ).exec();
    },
    setOwner: async (assetId: string, owner: string): Promise<void> => {
        await BoostersModel.updateOne({ assetId }, { $set: { owner } }).exec();
    },
    removeOne: async (assetId: string): Promise<void> => {
        await BoostersModel.updateOne({ assetId }, { $set: { excluded: true } }).exec();
    },
    batchRemove: async (assetIds: string[]): Promise<void> => {
        await BoostersModel.deleteMany({ assetId: { $in: assetIds } }).exec();
    },
};

export default boosterRepository;
