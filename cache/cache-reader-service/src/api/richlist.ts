import express from 'express';

import { apiListResolver } from '../domain/api';
import { getRichlists, getExcludeds, getTotalCirculationEggs } from '../services/richlist-services';
import getQueryParams from '../utils/getQueryParams';
import { RichList } from '../types/richlist';

const richlistRouter = express.Router();

richlistRouter.get('/richlist', async (req, res) => {
    return apiListResolver<RichList>(async () => {
        const { addressIds = [] } = getQueryParams(req.query, {
            addressIds: { type: 'string[]' },
        });
        const result = await getRichlists(addressIds);
        const formatedResult = {
            data: result,
            pagination: null,
        };
        return formatedResult;
    }, res);
});

richlistRouter.get('/richlist/excluded', async (req, res) => {
    return apiListResolver<RichList>(async () => {
        const result = await getExcludeds();
        const formatedResult = {
            data: result,
            pagination: null,
        };
        return formatedResult;
    }, res);
});

richlistRouter.get('/richlist/total-circulating-eggs', async (req, res) => {
    const { assets } = getQueryParams(req.query, {
        assets: { type: 'JSON' },
    });
    const result = await getTotalCirculationEggs(assets as Record<string, number>);
    const formatedResult = {
        data: result,
        pagination: null,
    };
    return formatedResult;
});

export default richlistRouter;
