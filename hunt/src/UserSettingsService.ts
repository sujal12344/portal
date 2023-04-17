import type { IAuthorization, IUserSettings } from './config/types';
import userSettingsRepository from './repository/user-settings';
import { RequestException } from './structures/exceptions';
import { checkAuthorization } from './middlewares/auth';

type AnyUser = { address?: string; deviceId?: string; auth?: IAuthorization };
type AuthUser = { address: string; deviceId?: string; auth: IAuthorization };

const getDefaultSettings = (user: AnyUser): IUserSettings => ({
    userAddress: user.address,
    deviceId: user.deviceId,
    showMyDucks: true,
});

const updateUserSetting = async (
    user: AnyUser,
    partialSettings: Omit<Partial<IUserSettings>, 'userAddress' | 'deviceId'>,
): Promise<void> => {
    const userSettings = await userSettingsRepository.getAll(user.address, user.deviceId);

    if (!userSettings) {
        const settings = {
            ...getDefaultSettings(user),
            ...partialSettings,
        };

        await userSettingsRepository.create(settings);
        return;
    }

    await userSettingsRepository.update(user, partialSettings);
};

class UserSettingsService {
    async getUserSettings(user: AnyUser): Promise<IUserSettings> {
        const userSettings = await userSettingsRepository.getAll(user.address, user.deviceId);

        if (!userSettings) {
            return getDefaultSettings(user);
        }

        return userSettings;
    }

    async updateShowDucks(user: AuthUser, flag: boolean): Promise<void> {
        checkAuthorization(user.address, user.auth);
        return updateUserSetting(user, { showMyDucks: flag });
    }

    async updateTheme(user: AnyUser, theme: 'halloween' | 'default'): Promise<void> {
        if (!user.address && !user.auth) {
            return updateUserSetting(user, { theme });
        }
        checkAuthorization(user.address, user.auth);
        return updateUserSetting(user, { theme });
    }

    async updateSettings(user: AuthUser, partialSettings: Partial<IUserSettings>): Promise<void> {
        if ('showMyDucks' in partialSettings) {
            return userSettingsService.updateShowDucks(user, partialSettings.showMyDucks);
        }
        if ('theme' in partialSettings) {
            return userSettingsService.updateTheme(user, partialSettings.theme);
        }

        throw new RequestException('Bad Request', 'Not supported', {
            meta: {
                settings: partialSettings,
                user,
            },
        });
    }

    async updateLoggedOutSettings(user: AnyUser, partialSettings: Partial<IUserSettings>): Promise<void> {
        if ('theme' in partialSettings) {
            return userSettingsService.updateTheme(user, partialSettings.theme);
        }

        throw new RequestException('Bad Request', 'Not supported', {
            meta: {
                settings: partialSettings,
                user,
            },
        });
    }
}

const userSettingsService = new UserSettingsService();

export default userSettingsService;
