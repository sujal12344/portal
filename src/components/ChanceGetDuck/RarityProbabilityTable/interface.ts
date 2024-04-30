import { TFunction } from 'react-i18next';

export interface RarityProbabilityTablePropsInterface {
    data: Array<{
        genotype: string;
        color: string;
        rarity: number;
        probability: number;
    }>;
    t: TFunction;
}
