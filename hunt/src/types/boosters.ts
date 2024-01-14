export enum BoosterTypeEnum {
    Snowball = 'ART-SNOWBALL',
    Gingerbread = 'ART-GNGR_BREAD',
    Tinsel = 'ART-TINSEL',
    STinsel = 'ART-STINSEL',
    XTinsel = 'ART-XTINSEL',
}

export const ALL_BOOSTERS = [
    BoosterTypeEnum.Snowball,
    BoosterTypeEnum.Gingerbread,
    BoosterTypeEnum.Tinsel,
    BoosterTypeEnum.STinsel,
    BoosterTypeEnum.XTinsel,
] as const;
type BoosterTuple = typeof ALL_BOOSTERS;
export type BoosterType = BoosterTuple[number];
