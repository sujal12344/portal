export interface IGenotypeTableProps {
    data: Array<{
        name: string;
        genotype: string;
        farmPower: number;
        probability: number;
    }>;
}
