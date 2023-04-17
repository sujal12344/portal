import { model, Schema } from 'mongoose';
import { EHuntEggRewardStatus, IHuntEggReward } from '../../config/types';

const huntEggRewards = new Schema<IHuntEggReward>({
    date: { type: Schema.Types.Date, required: true, index: true },
    cheats: [{ type: Schema.Types.ObjectId, ref: 'hunt-cheats' }],
    status: {
        type: String,
        required: true,
        index: true,
        enum: EHuntEggRewardStatus,
        default: EHuntEggRewardStatus.Pending,
    },
    submittedAdminAddress: { type: String, required: false },
    paidEggs: [{ type: Schema.Types.ObjectId, ref: 'GoldenEggs' }],
});

const HuntEggRewardsModel = model<IHuntEggReward>('hunt-egg-rewards', huntEggRewards);

export default HuntEggRewardsModel;
