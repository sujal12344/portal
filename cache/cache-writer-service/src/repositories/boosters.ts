import { BoostersModel, type Booster, NftOwnershipModel } from '../../../cache-common/models';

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
};

export default boosterRepository;
