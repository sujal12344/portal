export type ItemType = 'MANTLE' | 'ARTEFACT' | 'ACCESS' | 'PETE' | 'MUTARIUM';

export type NftType = ItemType | 'DUCK' | 'DUCKLING' | 'TRTL' | 'CANI' | 'FELI' | 'MTNT' | 'EAGL' | 'BULL';

type DuckName = `DUCK-${string}-${string}`;
type TurtleName = `TRTL-${string}-${string}`;
type CanineName = `CANI-${string}-${string}`;
type FelineName = `FELI-${string}-${string}`;
type MutantName = `MTNT-${string}-${string}`;
type EagleName = `EAGL-${string}-${string}`;
type BullName = `BULL-${string}-${string}`;

export type NftName =
    | MutantName
    | DuckName
    | TurtleName
    | CanineName
    | FelineName
    | EagleName
    | BullName
    | `BABY-${string}-${string}`
    | `ART-${string}`
    | 'DUCK-MANTLE-0'
    | 'ACCESS-RACE'
    | 'ACCESS-HUNT';

export enum RentalplaceView {
    OFFERS = 'offers',
    MY_DUCKS = 'my_ducks',
}

export const ALL_BOOSTERS = ['ART-SNOWBALL', 'ART-GNGR_BREAD', 'ART-TINSEL', 'ART-STINSEL', 'ART-XTINSEL'] as const;
type BoosterTuple = typeof ALL_BOOSTERS;
export type BoosterType = BoosterTuple[number];

export enum AnimalPrefixes {
    DUCK = 'DUCK',
    TRTL = 'TRTL',
    CANI = 'CANI',
    FELI = 'FELI',
    MTNT = 'MTNT',
    EAGL = 'EAGL',
    BULL = 'BULL',
}

export enum AnimalTypeByPrefix {
    DUCK = 'DUCK',
    TRTL = 'TURTLE',
    CANI = 'CANINE',
    FELI = 'FELINE',
    EAGL = 'EAGLE',
    MTNT = 'MUTANT',
    BULL = 'BULL',
}

export enum AllNftType {
    ACCESS = 'ACCESS',
    DUCK = 'DUCK',
    BABY = 'DUCKLING',
    ART = 'ARTEFACT',
    TRTL = 'TRTL',
    CANI = 'CANI',
    FELI = 'FELI',
    MTNT = 'MTNT',
    EAGL = 'EAGL',
    BULL = 'BULL',
}

export enum PortfolioClassRoutesNames {
    DUCKS = 'ducks',
    DUCKLINGS = 'ducklings',
    TURTLES = 'turtles',
    CANINES = 'canines',
    FELINES = 'felines',
    MUTANTS = 'mutants',
    EAGLES = 'eagles',
    BULLS = 'bulls',
}
