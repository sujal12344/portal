import { model, Schema } from 'mongoose';

import { CheatReasonsEnum, ICheat } from '../../config/types';

const { Types } = Schema;

const cheatSchema = new Schema<ICheat>({
    userAddress: { type: String, required: false, index: true, sparse: true },
    deviceId: { type: String, required: false, index: true, sparse: true },
    reason: { type: String, required: true, index: true, enum: CheatReasonsEnum },
    meta: { type: Types.Mixed, required: true },
    submitted: { type: Boolean, index: true, default: false },
    onTrial: { type: Boolean, index: true, default: false },
});

const cheatModel = model<ICheat>('hunt-cheats', cheatSchema);

export default cheatModel;
