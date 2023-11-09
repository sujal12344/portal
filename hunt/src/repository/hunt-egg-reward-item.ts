import { IHuntEggRewardItem } from '../config/types';
import { HuntEggRewardItemModel } from '../database';

const huntEggRewardItemRepository = {
    async getAllEnabled(): Promise<IHuntEggRewardItem[]> {
        return HuntEggRewardItemModel.find({ enabled: true }).lean();
    },
};

export default huntEggRewardItemRepository;
