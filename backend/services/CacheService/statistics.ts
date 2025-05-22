import { CacheApi } from '$shared/types';

import { get } from './common';

export const fetchNftStatistics = async (
    filters: CacheApi.StatisticsTimeSeriesFilter = {
        from: new Date(0).getTime().toString(),
        to: new Date().getTime().toString(),
    },
): Promise<CacheApi.NftStatistic> => get<CacheApi.NftStatistic>(`/v1/statistics/nfts`, { ...filters });

export const fetchStatisticsTotalValues = async (
    filters: CacheApi.StatisticsTimeSeriesFilter = {
        from: new Date(0).getTime().toString(),
        to: new Date().getTime().toString(),
    },
): Promise<CacheApi.TotalValues> => get<CacheApi.TotalValues>(`/v1/statistics/total-values`, { ...filters });

export const fetchStatisticsTimeSeries = async (
    filters: CacheApi.StatisticsTimeSeriesFilter = {
        from: new Date(0).getTime().toString(),
        to: new Date().getTime().toString(),
    },
): Promise<CacheApi.TotalValues> => get<CacheApi.TotalValues>(`/v1/statistics/time-series`, { ...filters });

export const fetchRichlist = async (): Promise<CacheApi.BlacklistedWallets[]> =>
    get<CacheApi.BlacklistedWallets[]>(`/v1/statistics/richlist`);

export const fetchMergedItems = async (): Promise<CacheApi.CraftData[]> =>
    get<CacheApi.CraftData[]>(`/v1/statistics/craft`);

export const fetchOwners = async (): Promise<number> => get<number>(`/v1/statistics/owners`);

export const fetchNftsCreation = async (): Promise<CacheApi.NftsCreationByDate> =>
    get<CacheApi.NftsCreationByDate>(`/v1/statistics/wallets/nfts-creation`);

export const fetchMarketplaceStatisticsDaily = async (): Promise<CacheApi.MarketplaceDailyStatistics> =>
    get<CacheApi.MarketplaceDailyStatistics>(`/v1/statistics/marketplace/daily`);

export const fetchMarketplaceStatistics = async (): Promise<CacheApi.MarketplaceStatisticsResult> =>
    get<CacheApi.MarketplaceStatisticsResult>(`/v1/statistics/marketplace`);

export const fetchDuckINteractions = async (): Promise<CacheApi.DuckInteractionsByDate> =>
    get<CacheApi.DuckInteractionsByDate>(`/v1/statistics/ducks/interactions`);
