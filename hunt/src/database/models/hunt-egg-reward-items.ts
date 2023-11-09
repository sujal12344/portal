import { model, Schema } from 'mongoose';
import { IHuntEggRewardItem, RewardTypesEnum } from '../../config/types';

const huntEggRewardItemsSchema = new Schema<IHuntEggRewardItem>({
    name: { type: String, required: true },
    type: { type: String, required: true, enum: Object.keys(RewardTypesEnum) },
    nonRope: { type: Boolean, required: true },
    enabled: { type: Boolean, required: true, default: true, index: true },
});

const HuntEggRewardItemModel = model<IHuntEggRewardItem>(
    'HuntEggRewardItems',
    huntEggRewardItemsSchema,
    'hunt-egg-reward-items',
);

export default HuntEggRewardItemModel;
