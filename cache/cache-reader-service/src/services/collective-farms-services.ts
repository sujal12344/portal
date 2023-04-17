import { CollectiveFarmsModel, FarmRewardModel } from '../../../cache-common/models';

class CollectiveFarmsServices {
    async getCollectiveFarms() {
        return CollectiveFarmsModel.find({}, { distribution: 0 }).lean().exec();
    }

    async getRewardsForUser(address: string) {
        return FarmRewardModel.find({ address: address }, ['collectiveFarm', 'timestamp', 'amount']);
    }

    async getTotalRewardsForUser(address: string) {
        return FarmRewardModel.aggregate([
            {
                $match: {
                    address: address,
                },
            },
            {
                $group: {
                    _id: {
                        address: '$address',
                        collectiveFarm: '$collectiveFarm',
                    },
                    totalEarned: {
                        $sum: '$amount',
                    },
                    meta: { $first: '$$ROOT' },
                },
            },
        ]);
    }
}

const collectiveFarmsServices = new CollectiveFarmsServices();

export default collectiveFarmsServices;
