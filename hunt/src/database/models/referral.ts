import { model, Schema } from 'mongoose';

import { IReferral } from '../../config/types';

const { Types } = Schema;

const referralSchema = new Schema<IReferral>({
    address: { type: Types.String, unique: true, index: true },
    referrer: { type: Types.String, index: true },
    earnings: { type: Types.Number, default: 0 },
    lastEarnings: { type: Types.Number, default: 0 },
});

const ReferralModel = model<IReferral>('referralModel', referralSchema, 'referral');

export default ReferralModel;
