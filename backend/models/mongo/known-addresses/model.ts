import { Schema } from 'mongoose';

import type { KnownAddress } from './types';
import { cacheMongoose } from '../index';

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
