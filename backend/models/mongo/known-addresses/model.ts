import { Schema } from 'mongoose';

import { cacheMongoose } from '../index';
import type { KnownAddress } from './types';

const { Types } = Schema;

const knownAddressSchema = new Schema<KnownAddress>({
    address: { type: Types.String, unique: true, index: true },
    name: { type: Types.String },
    nickname: { type: Types.String },
    telegramUsername: { type: Types.String },
    trustworthy: { type: Types.Boolean, default: false },
});

const KnownAddressModel = cacheMongoose.model<KnownAddress>('KnownAddress', knownAddressSchema, 'known-addresses');

export default KnownAddressModel;
