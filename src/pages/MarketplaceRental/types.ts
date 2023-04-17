import { IDuckStrategy } from '$shared/types';
import { IDuckParamsFromGenotype } from '$shared/types/ducks';

export interface IWithDuckParams {
    parameters?: IDuckParamsFromGenotype;
}

export interface IWithStrategy {
    strategy?: IDuckStrategy;
}

export interface IWithRentalParams {
    lockDuration?: number;
    rewardRatio?: number;
}

export enum EStrategies {
    DUCK_HUNT = 'duck_hunt',
}

export enum EDealTypes {
    INSTANT = 'instant',
}

export enum EItemTypes {
    DUCKS = 'ducks',
}

export enum EMarketplaceSorting {
    REWARD_RATIO = 'rewardRatio',
    LOCK_DURATION = 'lockDuration',
    PRODUCTIVITY = 'eggProduction',
    CAPACITY = 'totalCapacity',
}

export interface WithUsdAuctionData {
    auction: {
        instantPriceUsd: number;
        startPriceUsd: number;
        highestBidUsd: number;
    };
}
