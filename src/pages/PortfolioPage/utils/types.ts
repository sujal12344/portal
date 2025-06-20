import { WithHuntParams, AssetDetails, Duckling, RebirthProps } from '$shared/types';
import { AllAnimalProps, AnimalType, IAnimalDetailsLocked } from '$shared/types/animals';
import { IDuckDetailsLocked } from '$shared/types/ducks';
import { ShakesItProps } from '$shared/types/shakesIt';
import { ITurtleDetailsLocked } from '$shared/types/turtles';

export enum PortfolioClassRoutesNames {
    DUCKS = 'ducks',
    DUCKLINGS = 'ducklings',
    TURTLES = 'turtles',
    CANINES = 'canines',
    FELINES = 'felines',
    MUTANTS = 'mutants',
    EAGLES = 'eagles',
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
    VEGG_FARMING = 'veggFarming',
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
    IMPORT_MANTLE = 'importMantle',
}

export type UserHasAnimal = {
    [Key in (typeof PortfolioClassRoutesNames)[keyof typeof PortfolioClassRoutesNames]]: boolean;
};

// Used for useUserPageNfts hook to define the correct return type.
export type NftElementType<T, H extends boolean> = T extends AnimalType.DUCKS
    ? H extends true
        ? IDuckDetailsLocked & WithHuntParams & AssetDetails
        : IDuckDetailsLocked
    : T extends AnimalType.TURTLES
      ? ITurtleDetailsLocked
      : T extends AnimalType.CANINES
        ? IAnimalDetailsLocked
        : T extends AnimalType.FELINES
          ? IAnimalDetailsLocked
          : T extends AnimalType.MUTANTS
            ? IAnimalDetailsLocked
            : T extends AnimalType.EAGLES
              ? IAnimalDetailsLocked
              : T extends PortfolioTabs.DUCKLING
                ? Duckling
                : T extends PortfolioTabs.REBIRTH
                  ? RebirthProps
                  : T extends PortfolioTabs.SHAKEIT
                    ? ShakesItProps
                    : T extends PortfolioTabs.ITEM
                      ? unknown
                      : never;

export type UseUserPageNftsReturn<T, H extends boolean> = T extends AnimalType[]
    ? NftElementType<T[number], H>[]
    : T extends AnimalType
      ? NftElementType<T, H>[]
      : T extends 'ALL-CLASSES'
        ? AllAnimalProps[]
        : T extends PortfolioTabs.ITEM
          ? unknown[]
          : never;
