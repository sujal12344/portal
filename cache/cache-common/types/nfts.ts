export type ItemType = 'MANTLE' | 'ARTEFACT' | 'ACCESS';

export type NftType = ItemType | 'DUCK' | 'DUCKLING';

export type DuckName = `DUCK-${string}-${string}`;

export type NftName =
    | DuckName
    | `BABY-${string}-${string}`
    | `ART-${string}`
    | 'DUCK-MANTLE-0'
    | 'ACCESS-RACE'
    | 'ACCESS-HUNT';

export enum RentalplaceView {
    OFFERS = 'offers',
    MY_DUCKS = 'my_ducks',
}
