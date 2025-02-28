import express from 'express';
import InGameNumbers from '../../cron/in-game-numbers';
import lastPurchasesLogModel from '../../cron/last-purchases-log';

const AnalyticsRoutes = express.Router();

AnalyticsRoutes.get('/in-game-numbers', async (req, res) => {
    const inGameNumbers = await InGameNumbers.findOne();
    res.json(inGameNumbers);
});

AnalyticsRoutes.get('/last-purchases', (req, res) => {
    lastPurchasesLogModel.find({}, (error, data: any) => {
        res.status(200).json(data);
    });
});

export default AnalyticsRoutes;
