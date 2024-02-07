import { Schema } from 'mongoose';

import type { KnownReferrers } from './types';
import { cacheMongoose } from '../index';

const { Types } = Schema;

const referralSchema = new Schema<KnownReferrers>({
    address: { type: Types.String, unique: true, index: true },
    trustworthy: { type: Types.Boolean, default: false },
});

const KnownReferrersModel = cacheMongoose.model<KnownReferrers>(
    'KnownReferrersModel',
    referralSchema,
    'known-referrers',
);

export default KnownReferrersModel;
