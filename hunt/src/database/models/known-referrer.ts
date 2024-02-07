import { Schema, model } from 'mongoose';
import { KnownReferrers } from '../../config/types';

const { Types } = Schema;

const referralSchema = new Schema<KnownReferrers>({
    address: { type: Types.String, unique: true, index: true },
    trustworthy: { type: Types.Boolean, default: true },
});

const KownReferrersModel = model<KnownReferrers>('KnownReferrersModel', referralSchema, 'known-referrers');

export default KownReferrersModel;
