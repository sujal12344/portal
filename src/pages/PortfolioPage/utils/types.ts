import { AnimalType } from '$shared/types/animals';

export enum PortfolioClassRoutesNames {
    DUCKS = 'ducks',
    DUCKLINGS = 'ducklings',
    TURTLES = 'turtles',
    CANINES = 'canines',
    FELINES = 'felines',
    MUTANTS = 'mutants',
    // EAGLES = 'eagles', Enable in eagles release
}

export enum PortfolioItemsRoutesNames {
    REBIRTHS = 'rebirths',
    SHAKE_IT = 'shake-it',
    ITEMS = 'items',
}

export type PortfolioAllRoutes = PortfolioClassRoutesNames | PortfolioItemsRoutesNames;

export enum PortfolioTabs {
    DUCKLING = 'DUCKLING',
    REBIRTH = 'REBIRTH',
    SHAKEIT = 'SHAKE-IT',
    ITEM = 'ITEM',
}

export type PortfolioType = AnimalType | PortfolioTabs;

export enum ModalConfigsFilterActions {
    FARMING = 'farming',
    MANTLE = 'mantle',
    GLASSES = 'glasses',
    WEAR = 'wear',
    POTION = 'potion',
    MORE = 'more',
    FEED = 'feed',
    SHAKE = 'shake',
    STAKE_ITEM = 'stake',
    REDEEM_MUTARIUM = 'redeem',
    HOUSE = 'house',
    MIRROR = 'mirror',
}

export type UserHasAnimal = {
    [Key in (typeof PortfolioClassRoutesNames)[keyof typeof PortfolioClassRoutesNames]]: boolean;
};
