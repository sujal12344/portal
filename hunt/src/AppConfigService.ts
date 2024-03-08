import type { IAppConfig } from './config/types';
import type { AppConfig } from './types';
import { AppConfigModel } from './database';
import { ONE_DAY, ONE_MINUTE } from './constants';
import { APP_CONFIGS } from './enums';
import CacheMap from './structures/CacheMap';
import sentryLoggerService, { SentryLoggingTags } from './LoggerService';
import { attempt, log } from './utils';
import ducksStorage from './local-storages/ducks';
import wearableContractDataStorage from './contracts-storages/wearable';

class AppConfigService {
    protected cache = new CacheMap<keyof AppConfig, any>({ ttl: 2 * ONE_MINUTE });

    protected get<K extends keyof AppConfig>(name: K, defaultValue?: AppConfig[K]): AppConfig[K] {
        return this.cache.get(name) ?? defaultValue;
    }

    protected update = async () => {
        const configs = await AppConfigModel.find({}).lean().exec();
        configs.forEach((config) => {
            this.cache.set(config.name as keyof AppConfig, config.value);
        });
    };

    init = async (): Promise<void> => {
        await this.update();
        setInterval(this.update, ONE_MINUTE);
        log('[APP_CONFIGS] init complete');
    };

    async lock(name: keyof AppConfig) {
        await AppConfigModel.findOneAndUpdate({ name }, { $set: { _lock: true } });
    }

    async unlock(name: keyof AppConfig) {
        await AppConfigModel.findOneAndUpdate({ name }, { $set: { _lock: false } });
    }

    async getMarketingDucksPoolSize(): Promise<number> {
        const config = await attempt(
            () => AppConfigModel.findOne({ name: APP_CONFIGS.MARKETING_DUCKS_POOL_SIZE }).lean().exec(),
            {
                isResultSatisfies: (res: IAppConfig | null) => res?._lock !== true,
                maxAttempts: 5,
                interAttemptsSleepTime: 1000,
            },
        ).catch((e) => {
            log('[ERROR][GET MARKETING DUCKS POOL SIZE]', e);
            sentryLoggerService.captureException(e, {
                tags: {
                    [SentryLoggingTags.Mongo]: true,
                },
                extra: {
                    message: 'Cannot get marketing ducks pool size',
                },
            });
            return { value: null };
        });

        return config?.value ?? 0;
    }

    async getMarketingDucksPoolSizeConcurrently<R>(routine: (value: number) => Promise<R> | R): Promise<R> {
        const value = await this.getMarketingDucksPoolSize();
        await this.lock(APP_CONFIGS.MARKETING_DUCKS_POOL_SIZE);
        const res = await routine(value);
        await this.unlock(APP_CONFIGS.MARKETING_DUCKS_POOL_SIZE);

        return res;
    }

    async decrementMarketingDucksPoolSize(): Promise<number> {
        const config = await AppConfigModel.findOneAndUpdate(
            { name: APP_CONFIGS.MARKETING_DUCKS_POOL_SIZE },
            { $inc: { value: -1 } },
            { returnDocument: 'after' },
        ).lean();

        return config?.value;
    }

    getDuckCapacityQuotient(): number {
        return this.get(APP_CONFIGS.DUCK_CAPACITY_QUOTIENT, 15);
    }

    getDuckDailyLimitQuotient(): number {
        return this.get(APP_CONFIGS.DUCK_DAILY_LIMIT_QUOTIENT, 2);
    }

    getDuckDegradationQuotient(): number {
        return this.get(APP_CONFIGS.DUCK_DEGRADATION_QUOTIENT, 1);
    }

    getSpiceForHuntPowerQuotient(): number {
        return this.get(APP_CONFIGS.SPICE_FOR_HUNT_POWER_QUOTIENT, 5);
    }

    getDefaultMaxRewardsPerDevicePerDay(): number {
        return this.get(APP_CONFIGS.MAX_REWARDS_PER_DEVICE_PER_DAY, 3);
    }

    getDefaultCapacityLimitPerDevice(): number {
        return this.get(APP_CONFIGS.MAX_CAPACITY_PER_DEVICE, 7);
    }

    getEggOpeningDistance(): number {
        return this.get(APP_CONFIGS.LOCATION_APPROXIMATION, 50);
    }

    async getEggOpeningDistanceWithBoosts(address: string): Promise<number> {
        const userDucks = ducksStorage.getOwnedByUser(address);
        const bonusses = await wearableContractDataStorage.getTotalBonusFromPets(userDucks);
        const totalAdditionalRange =
            bonusses.additionalRangePinguin + bonusses.additionalRangeSledge + bonusses.additionalRangeBunny;
        log(
            '[OPENINGSDISTANCE]',
            totalAdditionalRange,
            bonusses.additionalRangePinguin,
            bonusses.additionalRangeSledge,
            bonusses.additionalRangeBunny,
            this.getEggOpeningDistance(),
        );
        return totalAdditionalRange + this.getEggOpeningDistance();
    }

    async getPetsBonusses(address: string) {
        const userDucks = await ducksStorage.getOwnedByUser(address);
        const petResponse = await Promise.all(
            userDucks.map(function (d) {
                return wearableContractDataStorage.getDuckABonusFromPets(d.assetId);
            }),
        );

        const pets = petResponse.filter(({ pet }) => pet);
        const bonusses = await wearableContractDataStorage.getTotalBonusFromPets(userDucks);
        return { pets, bonusses };
    }

    getFreeEggMinReward(): number {
        return this.get(APP_CONFIGS.FREE_EGG_MIN_REWARD, 0.005);
    }

    getFreeEggMaxReward(): number {
        return this.get(APP_CONFIGS.FREE_EGG_MAX_REWARD, 0.2);
    }

    getEggMinReward(): number {
        return this.get(APP_CONFIGS.EGG_MIN_REWARD, 0.03);
    }

    getEggMaxReward(): number {
        return this.get(APP_CONFIGS.EGG_MAX_REWARD, 0.5);
    }

    getEggMinRewardSpreadPercent(): number {
        return this.get(APP_CONFIGS.EGG_MIN_REWARD_SPREAD_PERCENT, 5);
    }

    getEggMaxRewardSpreadPercent(): number {
        return this.get(APP_CONFIGS.EGG_MAX_REWARD_SPREAD_PERCENT, 50);
    }

    getOtherEggsMaxVisibleDistance(): number {
        return this.get(APP_CONFIGS.OTHER_EGG_MAX_VISIBLE_DISTANCE, 10_000);
    }

    getOtherEggsMaxQuantity(): number {
        return this.get(APP_CONFIGS.OTHER_EGG_MAX_QUANTITY, 20);
    }

    getOtherDucksNearbyVisibilityDistance(): number {
        return this.get(APP_CONFIGS.OTHER_DUCKS_NEARBY_VISIBILITY_DISTANCE, 10_000);
    }

    getOtherDucksNearbyMaxQuantity(): number {
        return this.get(APP_CONFIGS.OTHER_DUCKS_NEARBY_MAX_QUANTITY, 20);
    }

    getEggMinDistance(): number {
        return this.get(APP_CONFIGS.EGG_MIN_DISTANCE, 200);
    }

    getRopeMaxPrice(): number {
        return this.get(APP_CONFIGS.ROPE_MAX_PRICE, 0.1);
    }

    getRopeMaxDistance(): number {
        return this.get(APP_CONFIGS.ROPE_MAX_DISTANCE, 1000);
    }

    getDevFeedLimitAmount(): number {
        return this.get(APP_CONFIGS.DEV_FEED_LIMIT, 0);
    }

    getFeedLimitActiveRewardMultiplier(): number {
        return this.get(APP_CONFIGS.FEED_LIMIT_ACTIVE_REWARD_MULTIPLIER, 2);
    }

    getFeedLimitPassiveRewardMultiplier(): number {
        return this.get(APP_CONFIGS.FEED_LIMIT_PASSIVE_REWARD_MULTIPLIER, 0.5);
    }

    getDuckUnlockRequestDelay(): number {
        return this.get(APP_CONFIGS.DUCK_UNLOCK_REQUEST_DELAY, ONE_DAY); // 1 day
    }

    getEasterEggChance(): number {
        return this.get(APP_CONFIGS.EGG_EASTER_EGG_CHANCE, 0.1);
    }

    getLivenessVerificationTime(): number {
        return this.get(APP_CONFIGS.LIVENESS_VERIFICATION_INTERVAL_HOURS, 6);
    }

    getSpiceRewardMultiplier(): number {
        return this.get(APP_CONFIGS.SPICE_MULTIPLIER, 6);
    }

    getDuckCapacityBonus(): number {
        return this.get(APP_CONFIGS.DUCK_CAPACITY_BONUS, 0); // TODO: change to 200 after tests
    }

    getDuckGenerationCoefficient(): number {
        return this.get(APP_CONFIGS.DUCK_GENERATION_COEFFICIENT_BONUS, 1); // TODO: change to 2 after tests
    }

    getIsDuckBonusesEnabled(): boolean {
        return this.get(APP_CONFIGS.IS_DUCK_BONUS_ENABLED, false); // TODO: change to true after tests
    }

    getRopedEggDailyRewardLimit(): number {
        return this.get(APP_CONFIGS.ROPED_EGG_DAILY_REWARDS_LIMIT, 1);
    }

    getEggDailyRewardLimit(): number {
        return this.get(APP_CONFIGS.EGG_DAILY_REWARDS_LIMIT, 1);
    }
}

const appConfig = new AppConfigService();

export default appConfig;
