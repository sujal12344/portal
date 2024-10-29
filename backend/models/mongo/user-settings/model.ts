import { Schema } from 'mongoose';

import { cacheMongoose } from '../index';
import type { UserSetting } from './types';

const { Types } = Schema;

const userSettingSchema = new Schema<UserSetting>({
    address: { type: Types.String, index: true, unique: true },
});

export const UserSettingModel = cacheMongoose.model<UserSetting>('UserSetting', userSettingSchema, 'user-settings');

export default UserSettingModel;
