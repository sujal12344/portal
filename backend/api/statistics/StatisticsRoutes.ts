import express from 'express';
import cacheService from '../../services/CacheService';

const StatisticsRoutes = express.Router();

StatisticsRoutes.get('/statistics/total-values', async (req, res) => {
    const data = await cacheService.fetchStatisticsTotalValues();

    res.json(data);
});

StatisticsRoutes.get('/statistics/time-series', async (req, res) => {
    const data = await cacheService.fetchStatisticsTimeSeries();

    res.json(data);
});

export default StatisticsRoutes;
