import { Booster, BoostersModel } from '../../../cache-common/models';

const boostersRepository = {
    async getUserBoosters(userAddress: string): Promise<Booster[]> {
        return BoostersModel.find({
            owner: userAddress,
            activatedAt: null,
        })
            .select({
                assetId: 1,
                name: 1,
            })
            .lean();
    },
};

export default boostersRepository;
