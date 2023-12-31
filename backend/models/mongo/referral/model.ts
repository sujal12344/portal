import { Schema } from 'mongoose';

import type { Referral } from './types';
import { cacheMongoose } from '../index';

const { Types } = Schema;

const referralSchema = new Schema<Referral>({
    address: { type: Types.String, unique: true, index: true },
    referrer: { type: Types.String, index: true },
});

const ReferralModel = cacheMongoose.model<Referral>('referralModel', referralSchema, 'referral');

export default ReferralModel;
