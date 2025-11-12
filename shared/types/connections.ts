export type DuckConnectionType =
    | 'BACK'
    | 'HEAD'
    | 'HELMET'
    | 'MASK'
    | 'ACCESSORY'
    | 'TOP'
    | 'HOUSE'
    | 'LEFT_WING'
    | 'RIGHT_WING'
    | 'PET'
    | 'TAIL';

export type DuckConnections = Partial<Record<DuckConnectionType, `ART-${string}` | 'PETE' | 'DUCK-MANTLE-0'>>;

export type AnimalsConnectionType = 'PET' | 'BACK' | 'TAIL' | 'ACCESSORY' | 'HEAD' | 'HELMET' | 'MASK'; // Except Ducks all other animals just accept Pets for now.

export type AnimalsConnections = Partial<Record<AnimalsConnectionType, `ART-${string}`>>;
