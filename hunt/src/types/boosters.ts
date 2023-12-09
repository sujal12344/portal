export enum BoosterTypeEnum {
    Snowball = 'ART-SNOWBALL',
    Gingerbread = 'ART-GNGR_BREAD',
}

export const ALL_BOOSTERS = [BoosterTypeEnum.Snowball, BoosterTypeEnum.Gingerbread] as const;
type BoosterTuple = typeof ALL_BOOSTERS;
export type BoosterType = BoosterTuple[number];
