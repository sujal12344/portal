import express from 'express';

import { apiEntityResolver } from '../domain/api';
import { getItem } from '../services/items-serices';

const itemsRouter = express.Router();

itemsRouter.get('/items/:assetId', async (req, res) => {
    const { assetId } = req.params;

    return apiEntityResolver(async () => {
        const item = await getItem(assetId);

        return { entity: item };
    }, res);
});

export default itemsRouter;
