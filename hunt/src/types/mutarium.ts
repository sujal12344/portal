export enum MutariumTypeEnum {
    D = 'ART-MUTARIUM-D',
    G = 'ART-MUTARIUM-G',
}

//TODO WHY IS MUTANT TYPES IN HUNT????
export const ALL_MUTANTS = [MutariumTypeEnum.D, MutariumTypeEnum.G] as const;
