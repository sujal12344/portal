import { IDuckParamsFromGenotype } from '$shared/types/ducks';

export interface IWithDuckParams {
    parameters?: IDuckParamsFromGenotype;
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
    METARACE = 'metarace',
    COLLECTION = 'collection',
    DUCK_HUNT = 'duck_hunt',
}

export enum EDealTypes {
    INSTANT = 'instant',
    AUCTION = 'auction',
}

export enum EItemTypes {
    DUCKS = 'ducks',
    ITEMS = 'items',
    COSMETIC_ARTIFACTS = 'cosmetic_artifacts',
    BOOSTERS = 'boosters',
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
