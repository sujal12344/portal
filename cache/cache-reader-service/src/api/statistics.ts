import express from 'express';

import { apiEntityResolver } from '../domain/api';
import statisticsService from '../services/statistic-services';
import getQueryParams from '../utils/getQueryParams';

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

export default statisticsRouter;
