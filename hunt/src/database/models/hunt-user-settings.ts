import { model, Schema } from 'mongoose';

import type { IUserSettings } from '../../config/types';

const userSettingsSchema = new Schema<IUserSettings>({
    userAddress: { type: String, required: false, index: true, sparse: true },
    deviceId: { type: String, required: false, index: true, sparse: true },
    showMyDucks: { type: Boolean, required: false, default: true },
    theme: { type: String, required: false },
});

const UserSettingsModel = model<IUserSettings>('hunt-user-settings', userSettingsSchema);

export default UserSettingsModel;
