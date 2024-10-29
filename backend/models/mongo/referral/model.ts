import { Schema } from 'mongoose';

import { cacheMongoose } from '../index';
import type { Referral } from './types';

const { Types } = Schema;

const referralSchema = new Schema<Referral>({
    address: { type: Types.String, unique: true, index: true },
    referrer: { type: Types.String, index: true },
    earnings: { type: Types.Number, default: 0 },
    lastEarnings: { type: Types.Number, default: 0 },
});

const ReferralModel = cacheMongoose.model<Referral>('referralModel', referralSchema, 'referral');

export default ReferralModel;
