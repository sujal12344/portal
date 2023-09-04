import { model, Schema } from 'mongoose';

import type { ICollectiveFarmType } from '../types';

const farmSchema = new Schema<ICollectiveFarmType>({
    title: { type: Schema.Types.String },
    description: { type: Schema.Types.String },
    threshold: { type: Schema.Types.Number },
    fee: { type: Schema.Types.Number },
    shareTokenId: { type: Schema.Types.String },
    shareAssetId: { type: Schema.Types.String },
    totalLiquidity: { type: Schema.Types.Number },
    participants: { type: Schema.Types.Number },
    distribution: { type: Schema.Types.Map },
    eggBalance: { type: Schema.Types.Number },
    wavesBalance: { type: Schema.Types.Number },
    contract: { type: Schema.Types.String, unique: true },
    socials: { type: Schema.Types.Mixed } as any,
    cover: { type: Schema.Types.String },
    locked_investments: { type: Schema.Types.Boolean },
});

const CollectiveFarmsModel = model<ICollectiveFarmType>('Farm', farmSchema);

export default CollectiveFarmsModel;
