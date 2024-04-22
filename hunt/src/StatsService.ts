import { RewardTypesEnum } from './config/types';
import userService from './UserService';
import appConfigService from './AppConfigService';
import goldenEggRepository from './repository/golden-eggs';
import gameParamsServices from './services/game-params';
import ducksStorage from './local-storages/ducks';
import wearableContractDataStorage from './contracts-storages/wearable';

class StatsService {
    getUsersMaxEggsPerDay = async (address: string): Promise<number> => {
        const defaultDailyLimit = appConfigService.getDefaultMaxRewardsPerDevicePerDay();
        const userHatchingValue = userService.getHatchingValue(address);
        const userDucks = ducksStorage.getOwnedByUser(address);

        if (userDucks.length === 0) {
            return defaultDailyLimit;
        }

        const ducks = await Promise.all(userDucks.map(gameParamsServices.getDuckDailyLimit));

        return ducks.reduce((acc, dailyLimit) => acc + dailyLimit, defaultDailyLimit + userHatchingValue);
    };

    async getUserTotalCapacity(address: string, deviceId?: string): Promise<number> {
        const freeLimit = appConfigService.getDefaultCapacityLimitPerDevice();
        const userHatchingValue = userService.getHatchingValue(address);
        const userDucks = ducksStorage.getOwnedByUser(address);
        console.log('userDucks LOG ', userDucks, userHatchingValue, freeLimit);
        if (userDucks.length === 0) {
            return freeLimit;
        }
        const ducksWithTotalCapacity = await Promise.all(userDucks.map(gameParamsServices.getDuckTotalCapacity));
        return ducksWithTotalCapacity.reduce((total, capacity) => total + capacity, freeLimit + userHatchingValue);
    }

    async getUserTotalEarnedSpice(address: string, deviceId?: string) {
        const userRewards = await goldenEggRepository.getUnpaidRewardsForUser(address, deviceId);
        const spiceRewardMultiplier = appConfigService.getSpiceRewardMultiplier();

        return userRewards.reduce((acc, { opened, reward }) => {
            return (
                acc +
                (opened && reward && reward.type === RewardTypesEnum.SPICE
                    ? reward.amount * (reward.multiplier ?? 1) * spiceRewardMultiplier
                    : 0)
            );
        }, 0);
    }

    async getTotalEarnedSpiceActiveAndPassive(
        address: string,
        deviceId?: string,
    ): Promise<{ active: number; passive: number }> {
        const userRewards = await goldenEggRepository.getPaidRewardsForUser(address, deviceId);

        return userRewards.reduce(
            ({ active, passive }, { openedByUserAddress, opened, reward }) => {
                const isReward = opened && reward && reward.type === RewardTypesEnum.SPICE;
                const isActive = isReward && openedByUserAddress === reward.receiverAddress;
                const isPassive = isReward && openedByUserAddress !== reward.receiverAddress;
                return {
                    active: active + (isActive ? reward.amount : 0),
                    passive: passive + (isPassive ? reward.amount : 0),
                };
            },
            { active: 0, passive: 0 },
        );
    }
}

const statsService = new StatsService();

export default statsService;
