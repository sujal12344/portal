export type ItemType = 'MANTLE' | 'ARTEFACT' | 'ACCESS' | 'PETE';

export type NftType = ItemType | 'DUCK' | 'DUCKLING' | 'TRTL';

export type DuckName = `DUCK-${string}-${string}`;
export type TurtleName = `TRTL-${string}-${string}`;

export type NftName =
    | DuckName
    | TurtleName
    | `BABY-${string}-${string}`
    | `ART-${string}`
    | 'DUCK-MANTLE-0'
    | 'ACCESS-RACE'
    | 'ACCESS-HUNT';

export enum RentalplaceView {
    OFFERS = 'offers',
    MY_DUCKS = 'my_ducks',
}
