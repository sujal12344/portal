import { Bid } from './auctions';

export type TotalValues = {
    totalBreedings: number;
};

export interface StatisticsTimeSeriesFilter {
    from: string;
    to: string;
}

export type TimeSeriesResultItem = { date: string; count: number };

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

export interface AuctionEntity {
    auctionId: string;
    assetId: string;
    currency: string;
    description: string;
    instantPrice: number;
    startPrice: number;
    startedAt: number;
    status: string;
    type: string;
    bids: Bid[];
}

export interface NftStatistic {
    type: string;
    totalValues: StatisticsTotalValuesResult;
    totalValuesLastMonth: StatisticsTotalValuesResult;
    timeSeries: StatisticsTimeSeriesResult;
}

export interface BlacklistedWallets {
    address: string;
    excluded: boolean;
}

export type CraftData = {
    burned: Array<{ assetId: string; name: string }>;
    created: { assetId: string; name: string };
    createdBy: string;
    mergedAt: Date;
};

export type NftOwners = {
    assetId: string;
    owner: string;
};

type NftsCreation = {
    senders: string[];
    count: number;
    functionName: string;
    dApp: string;
};

export type NftsCreationByDate = {
    allTime: NftsCreation[];
    lastMonth: NftsCreation[];
    last24h: NftsCreation[];
};

type DuckInteractions = {
    simpleInteractions: Array<{
        count: number;
        dApp: string;
    }>;
    methodCounts: Array<{
        count: number;
        dApp: string;
        functionName: string;
    }>;
};

export type DuckInteractionsByDate = {
    allTime: DuckInteractions;
    lastMonth: DuckInteractions;
    last24h: DuckInteractions;
};

export type MarketplaceStatisticsStats = {
    created: number;
    cancelled: number;
    open: number;
    finished: number;
};

export type MarketplaceStatistics = {
    type: string;
    stats: MarketplaceStatisticsStats;
};

export type MarketplaceStatisticsResult = {
    allTime: MarketplaceStatistics;
    lastMonth: MarketplaceStatistics;
    last24h: MarketplaceStatistics;
};

export type MarketplaceDailyStatistics = {
    data: Array<{ date: string; count: number }>;
    type: string;
};
