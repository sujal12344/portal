import express from 'express';
import cacheService from '../../services/CacheService';

const RichlistRoutes = express.Router();

RichlistRoutes.get('/richlist/excluded', async (req, res) => {
    const data = await cacheService.fetchExcludedRichlist();

    res.json(data);
});

export default RichlistRoutes;
