import type { IUserSettings } from '../config/types';
import { UserSettingsModel } from '../database';
import { isReadonly } from '../utils';

const userSettingsRepository = {
    getAll: async (userAddress: string, deviceId?: string): Promise<IUserSettings> => {
        return UserSettingsModel.findOne({ $or: [{ userAddress }, { deviceId }] }).lean();
    },

    create: async (userSettings: IUserSettings): Promise<void> => {
        if (isReadonly()) {
            return;
        }
        await UserSettingsModel.create(userSettings);
    },

    update: async (
        user: { address?: string; deviceId?: string },
        partialSettings: Partial<IUserSettings>,
    ): Promise<void> => {
        if (isReadonly()) {
            return;
        }
        const settings = { ...partialSettings };
        if (user.address) {
            settings.userAddress = user.address;
        }
        if (user.deviceId) {
            settings.deviceId = user.deviceId;
        }

        await UserSettingsModel.updateMany(
            { $or: [{ userAddress: user.address }, { deviceId: user.deviceId }] },
            {
                $set: settings,
            },
        )
            .lean()
            .exec();
    },
};

export default userSettingsRepository;
