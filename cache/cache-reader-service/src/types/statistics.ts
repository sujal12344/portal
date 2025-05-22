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

type MarketplaceStatisticsStats = {
    created: number;
    cancelled: number;
    open: number;
    finished: number;
};

export type MarketplaceStatisticsResult = {
    allTime: {
        type: string;
        stats: MarketplaceStatisticsStats;
    };
    lastMonth: {
        type: string;
        stats: MarketplaceStatisticsStats;
    };
    last24h: {
        type: string;
        stats: MarketplaceStatisticsStats;
    };
};

export type MarketplaceDailyStatistics = {
    data: Array<{ date: string; count: number }>;
    type: string;
};
