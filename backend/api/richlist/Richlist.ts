import express from 'express';
import cacheService from '../../services/CacheService';

const RichlistRoutes = express.Router();

RichlistRoutes.get('/richlist/excluded', async (req, res) => {
    const data = await cacheService.fetchExcludedRichlist();
    res.json(data);
});

RichlistRoutes.get('/richlist/total-circulating-eggs', async (req, res) => {
    const assets = req.query as { [key: string]: string };
    const total = await cacheService.fetchTotalCirculatingEggs(assets);
    res.json({ data: total });
});

RichlistRoutes.get('/richlist/eggs', async (req, res) => {
    const assets = req.query as { [key: string]: string };
    const eggsRichlist = await cacheService.fetchRichlist(assets);
    res.json(eggsRichlist);
});

export default RichlistRoutes;
