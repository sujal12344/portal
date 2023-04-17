import type { UserSettings } from '$shared/types';

export type UserSetting = UserSettings & {
    address: string;
};
