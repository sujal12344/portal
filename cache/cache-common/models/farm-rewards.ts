import { model, Schema } from 'mongoose';

import type { ICollectiveFarmReward } from '../types';

const farmRewardSchema = new Schema<ICollectiveFarmReward>({
    address: { type: Schema.Types.String, index: true },
    collectiveFarm: { type: Schema.Types.String, index: true },
    amount: { type: Schema.Types.Number },
    timestamp: { type: Schema.Types.Date, index: true },
});

const FarmRewardModel = model<ICollectiveFarmReward>('FarmReward', farmRewardSchema);

export default FarmRewardModel;
