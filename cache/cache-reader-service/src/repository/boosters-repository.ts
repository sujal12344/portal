import { Booster, BoostersModel } from '../../../cache-common/models';

const boostersRepository = {
    async getUserBoosters(userAddress: string): Promise<Booster[]> {
        return await BoostersModel.aggregate([
            {
                $lookup: {
                    from: 'auctions',
                    localField: 'assetId',
                    foreignField: 'assetId',
                    as: 'auction',
                },
            },
            {
                $match: {
                    'auction.status': { $ne: 'open' },
                    'excluded': { $ne: true },
                    'owner': userAddress,
                },
            },
            {
                $project: {
                    assetId: 1,
                    name: 1,
                },
            },
        ]);
    },
};

export default boostersRepository;
