import { model, Schema } from 'mongoose';

import type { BoosterType } from '../types';

export interface Booster {
    assetId: string;
    issueHeight: number;
    owner: string;
    name: BoosterType;
    createdAt: Date;
    originTransactionId: string;

    activatedAt: Date;
    excluded?: boolean;
}

const { Types } = Schema;

const boosterSchema = new Schema<Booster>({
    assetId: { type: Types.String, index: true, unique: true },
    issueHeight: Schema.Types.Number,
    owner: { type: Schema.Types.String, index: true },
    name: { type: Schema.Types.String, index: true },
    createdAt: { type: Schema.Types.Date },
    originTransactionId: Schema.Types.String,

    activatedAt: { type: Schema.Types.Date, index: true },
    excluded: { type: Types.Boolean, default: false },
});

const BoostersModel = model<Booster>('Booster', boosterSchema, 'boosters');

export default BoostersModel;
