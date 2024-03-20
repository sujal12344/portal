export interface IPet {
    _id: string;
    assetId: string;
    name: string;
    type: string;
}

export enum Season {
    SPRING,
    SUMMER,
    AUTUMN,
    WINTER,
}

export interface IPetBonus {
    pet?: string;
    duckId?: string;
    additionalLimit: number;
    additionalCapacity: number;
    additionalSteal: number;
    easterEggCatchBonus: number;
    additionalRangePinguin: number;
    additionalRangeSledge: number;
    additionalRangeBunny: number;
    season?: Season;
    seasonBonus?: number;
}

export interface IBonusFromPets extends IPet, IPetBonus {}
