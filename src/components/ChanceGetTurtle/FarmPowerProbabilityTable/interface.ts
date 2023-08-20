export interface IFarmPowerTableProps {
    data: Array<{
        name: string;
        genotype: string;
        farmPower: number;
        probability: number;
        color?: number;
    }>;
}
