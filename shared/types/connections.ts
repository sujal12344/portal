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

export type DuckConnections = Partial<Record<DuckConnectionType, `ART-${string}`>>;
