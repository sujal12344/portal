import express from 'express';

import { apiEntityResolver, apiListResolver, isSort } from '../domain/api';
import { getItem, getItemsOnSale } from '../services/items-services';
import getQueryParams from '../utils/getQueryParams';

const itemsRouter = express.Router();

itemsRouter.get('/items/on-sale', async (req, res) => {
    return apiListResolver(() => {
        const { sort, size, page } = getQueryParams(req.query, {
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
        });
        return getItemsOnSale({ page, size }, sort);
    }, res);
});

itemsRouter.get('/items/:assetId', async (req, res) => {
    const { assetId } = req.params;

    return apiEntityResolver(async () => {
        const item = await getItem(assetId);

        return { entity: item };
    }, res);
});

export default itemsRouter;
