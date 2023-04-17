export interface RarityProbabilityTablePropsInterface {
    data: Array<{
        genotype: string;
        color: string;
        rarity: number;
        probability: number;
    }>;
}
