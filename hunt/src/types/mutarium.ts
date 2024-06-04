export enum MutariumTypeEnum {
    D = 'ART-MUTARIUM-D',
    G = 'ART-MUTARIUM-G',
}

export const ALL_MUTANTS = [MutariumTypeEnum.D, MutariumTypeEnum.G] as const;

type MutariumTuple = typeof ALL_MUTANTS;
