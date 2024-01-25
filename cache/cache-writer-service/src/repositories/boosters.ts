import { BoostersModel, type Booster, NftOwnershipModel, ItemPropsModel } from '../../../cache-common/models';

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
        console.log('DELETING BOOSTER WITH ' + assetId);
        await BoostersModel.updateOne({ assetId }, { $set: { excluded: true } }).exec();
    },
};

export default boosterRepository;
