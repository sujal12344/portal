import express from 'express';
import { apiEntityResolver, apiListResolver } from '../domain/api';
import { getAllJackpots, getFarmStats } from '../services/nfts-services';

const nftsRouter = express.Router();

nftsRouter.get('/farm-stats', async (req, res) => {
    return apiListResolver(async () => {
        const farmStats = await getFarmStats();
        return farmStats;
    }, res);
});

nftsRouter.get('/nfts/arkimals/jackpots', async (req, res) => {
    return apiEntityResolver(async () => {
        const jackpots = await getAllJackpots();
        return { entity: jackpots };
    }, res);
});

export default nftsRouter;
