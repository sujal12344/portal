import { IMutantDetails } from '$shared/types';
import { IDuckParamsFromGenotype } from '$shared/types/ducks';

export interface IWithDuckParams {
    parameters?: IDuckParamsFromGenotype | IMutantDetails;
}

export interface WithUsdAuctionData {
    auction: {
        instantPriceUsd: number;
        startPriceUsd: number;
        highestBidUsd: number;
    };
}

export enum EStrategies {
    JUST_TO_HAVE = 'just_to_have',
    FARMING = 'farming',
    DUCK_WARS = 'duck_wars',
    COLLECTION = 'collection',
    DUCK_HUNT = 'duck_hunt',
}

export enum EDealTypes {
    INSTANT = 'instant',
    AUCTION = 'auction',
}

export enum EItemTypes {
    DUCKS = 'ducks',
    TURTLES = 'turtles',
    CANINES = 'canines',
    FELINES = 'felines',
    MUTANTS = 'mutants',
    ITEMS = 'items',
    STORE = 'store',
}

export enum EMarketplaceSorting {
    HIGHEST_BID = 'highestBid',
    BUYOUT_PRICE = 'buyoutPrice',
    INITIAL_PRICE = 'initialPrice',
    RARITY = 'rarity',
    EST_BUYBACK = 'estBuyback',
    EST_REWARD = 'estReward',
    SPEED = 'speed',
    WEIGHT = 'weight',
    CONTROL = 'control',
    EGGS_PER_DAY = 'eggsPerDay',
}
