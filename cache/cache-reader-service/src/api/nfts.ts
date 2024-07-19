import express from 'express';
import { apiListResolver } from '../domain/api';
import { getFarmStats } from '../services/nfts-services';

const nftsRouter = express.Router();

nftsRouter.get('/farm-stats', async (req, res) => {
    return apiListResolver(async () => {
        const farmStats = await getFarmStats();
        return farmStats;
    }, res);
});

export default nftsRouter;
