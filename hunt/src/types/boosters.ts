export enum BoosterTypeEnum {
    Snowball = 'ART-SNOWBALL',
    Gingerbread = 'ART-GNGR_BREAD',
    Tinsel = 'ART-TINSEL',
}

export const ALL_BOOSTERS = [BoosterTypeEnum.Snowball, BoosterTypeEnum.Gingerbread, BoosterTypeEnum.Tinsel] as const;
type BoosterTuple = typeof ALL_BOOSTERS;
export type BoosterType = BoosterTuple[number];
