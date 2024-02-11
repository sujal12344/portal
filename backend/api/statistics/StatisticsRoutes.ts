import { CacheApi } from '$shared/types';
import express from 'express';
import cacheService from '../../services/CacheService';

const StatisticsRoutes = express.Router();

StatisticsRoutes.get('/statistics/total-values', async (req, res) => {
    const { from, to } = req.query;

    const data = await cacheService.fetchStatisticsTotalValues(
        from && ({ from, to } as CacheApi.StatisticsTimeSeriesFilter),
    );

    res.json(data);
});

StatisticsRoutes.get('/statistics/time-series', async (req, res) => {
    const { from, to } = req.query;

    const data = await cacheService.fetchStatisticsTimeSeries(
        from && ({ from, to } as CacheApi.StatisticsTimeSeriesFilter),
    );

    res.json(data);
});

StatisticsRoutes.get('/statistics/trtl/total-values', async (req, res) => {
    const { from, to } = req.query;

    const data = await cacheService.fetchStatisticsTotalValuesTRTL(
        from && ({ from, to } as CacheApi.StatisticsTimeSeriesFilter),
    );

    res.json(data);
});

StatisticsRoutes.get('/statistics/trtl/time-series', async (req, res) => {
    const { from, to } = req.query;

    const data = await cacheService.fetchStatisticsTimeSeriesTRTL(
        from && ({ from, to } as CacheApi.StatisticsTimeSeriesFilter),
    );

    res.json(data);
});

export default StatisticsRoutes;
