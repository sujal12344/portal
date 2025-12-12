import express from 'express';

import { apiEntityResolver } from '../domain/api';
import statisticsService from '../services/statistic-services';
import getQueryParams from '../utils/getQueryParams';
import statisticsRepository from '../repository/statistics-repository';
import transactionsRepository from '../repository/transactions-repository';

const statisticsRouter = express.Router();

statisticsRouter.get('/statistics/nfts', async (req, res) => {
    return apiEntityResolver(async () => {
        const { from, to } = getQueryParams(req.query, {
            from: { type: 'number' },
            to: { type: 'number' },
        });
        const data = await statisticsService.getNftStatistics(new Date(from), new Date(to));

        return { entity: data };
    }, res);
});

statisticsRouter.get('/statistics/total-values', async (req, res) => {
    return apiEntityResolver(async () => {
        const { from, to } = getQueryParams(req.query, {
            from: { type: 'number' },
            to: { type: 'number' },
        });
        const data = await statisticsService.getTotalValues(new Date(from), new Date(to));

        return { entity: data };
    }, res);
});

statisticsRouter.get('/statistics/time-series', async (req, res) => {
    return apiEntityResolver(async () => {
        const { from, to } = getQueryParams(req.query, {
            from: { type: 'number' },
            to: { type: 'number' },
        });

        const data = await statisticsService.getTimeSeries(new Date(from), new Date(to));

        return { entity: data };
    }, res);
});

statisticsRouter.get('/statistics/richlist', async (req, res) => {
    return apiEntityResolver(async () => {
        const data = await statisticsRepository.fetchRichlist();

        return { entity: data };
    }, res);
});

statisticsRouter.get('/statistics/marketplace/daily', async (req, res) => {
    return apiEntityResolver(async () => {
        const data = await statisticsRepository.fetchMarketplaceStatisticsDaily();

        return { entity: data };
    }, res);
});

statisticsRouter.get('/statistics/marketplace', async (req, res) => {
    return apiEntityResolver(async () => {
        const data = await statisticsRepository.fetchMarketplaceStatistics();

        return { entity: data };
    }, res);
});

statisticsRouter.get('/statistics/craft', async (req, res) => {
    return apiEntityResolver(async () => {
        const data = await statisticsRepository.fetchMergedItems();

        return { entity: data };
    }, res);
});

statisticsRouter.get('/statistics/owners', async (req, res) => {
    return apiEntityResolver(async () => {
        const data = await statisticsRepository.fetchUniqueOwners();

        return { entity: data };
    }, res);
});

statisticsRouter.get('/statistics/wallets/nfts-creation', async (req, res) => {
    return apiEntityResolver(async () => {
        const data = await transactionsRepository.fetchWalletsWithNftsCreationCount();

        return { entity: data };
    }, res);
});

statisticsRouter.get('/statistics/ducks/interactions', async (req, res) => {
    return apiEntityResolver(async () => {
        const data = await transactionsRepository.getInteractionStats();
        console.log('Duck interaction stats fetched at ', new Date().toISOString(), 'data:', data);
        return { entity: data };
    }, res);
});

export default statisticsRouter;
