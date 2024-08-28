export interface NftStatistic {
    type: string;
    totalValues: IStatistics;
    totalValuesLastMonth: IStatistics;
    timeSeries: StatisticsTimeSeriesResult;
}

export type IStatistics = {
    breedingCount: number;
    hatchesCount: number;
    rebirthsCount: number;
};

export type TimeSeriesResultItem = { date: string; count: number };

export type StatisticsTimeSeriesResult = {
    hatches: TimeSeriesResultItem[];
    rebirths: TimeSeriesResultItem[];
    breedings: TimeSeriesResultItem[];
};
