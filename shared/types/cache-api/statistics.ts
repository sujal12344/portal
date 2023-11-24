export type TotalValues = {
    totalBreedings: number;
};

export interface StatisticsTimeSeriesFilter {
    from: string;
    to: string;
}

type TimeSeriesResultItem = { date: string; count: number };

export type StatisticsTimeSeriesResult = {
    hatches: TimeSeriesResultItem[];
    rebirths: TimeSeriesResultItem[];
    breedings: TimeSeriesResultItem[];
};

export interface StatisticsTotalValuesResult {
    breedingCount: number;
    hatchesCount: number;
    rebirthsCount: number;
}
