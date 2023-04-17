import express from 'express';

import MarketplaceModel from '../../game/models/marketplace';

const CacheRoutes = express.Router();

CacheRoutes.get('/marketplace', async (req, res) => {
    // debugger;
    const marketplaceCache = await MarketplaceModel.get();
    res.json(marketplaceCache);
});

export default CacheRoutes;
