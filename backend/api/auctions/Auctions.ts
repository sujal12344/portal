import express from 'express';
import cacheService from '../../services/CacheService';

const AuctionsRoutes = express.Router();

AuctionsRoutes.get('/auctions', async (req, res) => {
    const { auctionIds } = req.query;

    const data = await cacheService.fetchAuctions(auctionIds as string[]);

    res.json(data);
});

AuctionsRoutes.get('/auctions/:nftId', async (req, res) => {
    const { nftId } = req.params;

    const data = await cacheService.fetchAuctionByNftId(nftId);

    res.json(data);
});

export default AuctionsRoutes;
