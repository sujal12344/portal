import apiService from '../ApiService';
import appConfigService from '../AppConfigService';
import type { ApiDuck, ApiDuckV2 } from '../config/types';
import huntStorage from '../contracts-storages/hunt';
import { getMaxRadius } from '../domain/locations';
import goldenEggRepository from '../repository/golden-eggs';
import huntDucksRepository from '../repository/hunt-ducks';
import gameParamsServices from '../services/game-params';
import type { DuckHuntParams, DuckHuntStats, WithHuntStats, WithPartialHuntParams } from '../types';
import { mapSequentially } from '../utils';

export type DuckLike = {
    assetId: string;
    name: string;
    canBreed: boolean;
    issueTimestamp: number;
    huntPower: number;
    owner: string;
    createdAt?: number;
};

class DucksEndpointServices {
    getHuntParams = async (duck: DuckLike): Promise<DuckHuntParams> => {
        const [huntDuck, laidEggs, laidEggLast24h] = await Promise.all([
            huntDucksRepository.getDuck(duck.assetId),
            goldenEggRepository.getDuckLaidEggsCount(duck),
            goldenEggRepository.getDuckLaidEggsCountLast24h(duck),
        ]);
        let canBeUnstakenAt = null;

        if (huntDuck?.unlockRequestAt) {
            const unlockRequestDelay = appConfigService.getDuckUnlockRequestDelay();
            const unlockRequestAt = huntDuck.unlockRequestAt.getTime();
            const lastUnlockTimestamp = huntStorage.getDuckUnlockTime(duck.assetId);

            if (unlockRequestAt > lastUnlockTimestamp) {
                canBeUnstakenAt = unlockRequestAt + unlockRequestDelay;
            }
        }

        return {
            dailyLimit: await gameParamsServices.getDuckDailyLimit(duck),
            initialTotalCapacity: gameParamsServices.getDuckInitialTotalCapacity(duck),
            totalCapacity: await gameParamsServices.getDuckTotalCapacity(duck),
            rechargeBonusCapacity: await gameParamsServices.getDuckTotalRechargeCapacity(duck),
            laidEggs,
            laidEggLast24h,
            maxRadius: getMaxRadius(duck.huntPower, duck.name),
            canBeUnstakenAt,
        };
    };

    getDuckStats = async (duck: DuckLike): Promise<DuckHuntStats> => {
        const [stolenEggs, collectedEggs, totalReward] = await Promise.all([
            goldenEggRepository.getDuckStolenEggsCount(duck),
            goldenEggRepository.getDuckCollectedOwnEggsCount(duck),
            goldenEggRepository.getDuckCollectedReward(duck),
        ]);

        return {
            collectedEggs,
            stolenEggs,
            totalReward,
        };
    };

    async injectHuntParams<T extends DuckLike>(ducks: T[]): Promise<Array<T & WithPartialHuntParams>>;
    async injectHuntParams<T extends DuckLike>(duck: T): Promise<T & WithPartialHuntParams>;
    async injectHuntParams<T extends DuckLike>(
        ducks: T | T[],
    ): Promise<(T & WithPartialHuntParams) | Array<T & WithPartialHuntParams>> {
        if (Array.isArray(ducks)) {
            return mapSequentially(async (duck) => ({ ...duck, hunt: await this.getHuntParams(duck) }), ducks);
        }

        return {
            ...ducks,
            hunt: await this.getHuntParams(ducks),
        };
    }

    async injectHuntStats<T extends DuckLike>(duck: T): Promise<T & WithHuntStats> {
        return {
            ...duck,
            stats: await this.getDuckStats(duck),
        };
    }

    getOneV2 = async (duckId: string): Promise<ApiDuckV2 & WithPartialHuntParams> => {
        const duck = await apiService.getOneDuckDetailsV2(duckId);
        if (!duck.huntPower) {
            duck.huntPower = duck.huntRarity;
            duck.rarity = duck.rarity;
        }
        const duckWithInjectedHuntParams = await this.injectHuntParams(duck);
        return duckWithInjectedHuntParams;
    };

    getOneWithStatsV2 = async (duckId: string): Promise<ApiDuckV2 & WithPartialHuntParams & WithHuntStats> => {
        const duck = await this.getOneV2(duckId);

        return this.injectHuntStats(duck);
    };

    /**
     * @deprecated
     */
    getOne = async (duckId: string): Promise<ApiDuck & WithPartialHuntParams> => {
        const duck = await apiService.getOneDuckDetails(duckId);
        const duckWithInjectedHuntParams = await this.injectHuntParams(duck);
        return duckWithInjectedHuntParams;
    };

    /**
     * @deprecated
     */
    getOneWithStats = async (duckId: string): Promise<ApiDuck & WithPartialHuntParams & WithHuntStats> => {
        const duck = await this.getOne(duckId);

        return this.injectHuntStats(duck);
    };

    /**
     * @deprecated
     */
    getDucksOnAddress = async (address: string): Promise<Array<ApiDuck & WithPartialHuntParams>> => {
        const ducks = await apiService.getDucksOnAddress(address);

        return this.injectHuntParams(ducks);
    };
}

const ducksEndpointServices = new DucksEndpointServices();

export default ducksEndpointServices;
