import type { UserSettings } from '$shared/types';

import UserSettingModel from '../models/mongo/user-settings';

class UserSettingsService {
    async get<K extends keyof UserSettings>(address: string, name: K): Promise<UserSettings[K] | undefined> {
        const settings = await UserSettingModel.findOne({ address }).lean();

        return settings?.[name];
    }

    async getAll(address: string): Promise<Partial<UserSettings>> {
        return UserSettingModel.findOne({ address }).lean() ?? {};
    }

    async set(address: string, settings: Partial<UserSettings>): Promise<Partial<UserSettings>> {
        return UserSettingModel.findOneAndUpdate({ address }, { $set: settings }, { upsert: true }).lean();
    }
}

const userSettingsService = new UserSettingsService();

export default userSettingsService;
