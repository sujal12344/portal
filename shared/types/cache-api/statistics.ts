export type TotalValues = {
    totalBreedings: number;
};

export interface StatisticsTimeSeriesFilter {
    from: string;
    to: string;
}

export type StatisticsTimeSeriesResult = Array<{
    date: string;
    breedingCount: number;
    hatchesCount: number;
    rebirthsCount: number;
}>;

export interface StatisticsTotalValuesResult {
    breedingCount: number;
    hatchesCount: number;
    rebirthsCount: number;
}
