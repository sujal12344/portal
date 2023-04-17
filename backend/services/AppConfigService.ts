import APP_CONFIGS, { type AppConfigs } from '$shared/constants/configs';
import CacheMap from '$shared/structures/CacheMap';
import { toRecord } from '$shared/utils';

import AppConfigModel from '../models/mongo/app-configs';

class AppConfigService {
    protected cache = new CacheMap<string, any>({ ttl: 60_000 });

    get<K1 extends keyof AppConfigs>(key: K1): Promise<AppConfigs[K1]>;
    get<K1 extends keyof AppConfigs, K2 extends keyof AppConfigs[K1]>(key1: K1, key2: K2): Promise<AppConfigs[K1][K2]>;
    get<K1 extends keyof AppConfigs, K2 extends keyof AppConfigs[K1], K3 extends keyof AppConfigs[K1][K2]>(
        key1: K1,
        key2: K2,
        key3: K3,
    ): Promise<AppConfigs[K1][K2][K3]>;
    get<
        K1 extends keyof AppConfigs,
        K2 extends keyof AppConfigs[K1],
        K3 extends keyof AppConfigs[K1][K2],
        K4 extends keyof AppConfigs[K1][K2][K3],
    >(key1: K1, key2: K2, key3: K3, key4: K4): Promise<AppConfigs[K1][K2][K3][K4]>;
    get<Keys extends [keyof AppConfigs, ...string[]]>(...keys: Keys): Promise<Get<Keys, AppConfigs>> {
        const key = keys.reduce((config: AppConfigs | string, key) => config[key], APP_CONFIGS as any);

        return this.cache.getOr(key, async () => {
            const { value } = (await AppConfigModel.findOne({ id: key }).lean()) ?? {};

            return value;
        });
    }

    async getAll(): Promise<Record<string, string | number | boolean>> {
        const appConfigs = await AppConfigModel.find().lean();

        return toRecord(
            appConfigs,
            ({ id }) => id,
            ({ value }) => value,
        );
    }
}

const appConfig = new AppConfigService();

export default appConfig;
