export type ItemType = 'MANTLE' | 'ARTEFACT' | 'ACCESS' | 'PETE' | 'MUTARIUM';

export type NftType = ItemType | 'DUCK' | 'DUCKLING' | 'TRTL' | 'CANI' | 'FELI' | 'MTNT';

export type DuckName = `DUCK-${string}-${string}`;
export type TurtleName = `TRTL-${string}-${string}`;
export type CanineName = `CANI-${string}-${string}`;
export type FelineName = `FELI-${string}-${string}`;
export type MutantName = `MTNT-${string}-${string}`;

export type NftName =
    | MutantName
    | DuckName
    | TurtleName
    | CanineName
    | FelineName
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

export const ALL_MUTANTS = ['ART-MUTARIUM-D', 'ART-MUTARIUM-G'];

export enum AnimalPrefixes {
    DUCK = 'DUCK',
    TRTL = 'TRTL',
    CANI = 'CANI',
    FELI = 'FELI',
    MTNT = 'MTNT',
}
