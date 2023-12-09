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
};

export default boosterRepository;
