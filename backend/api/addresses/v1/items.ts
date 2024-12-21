import express from 'express';

import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';

import addressGuard from '../../../middlewares/address-guard';
import cacheService from '../../../services/CacheService';
import { parseSort } from '../../../utils';

const addressItemsRouter = express.Router();

addressItemsRouter.get('/:address/available-perches', addressGuard, async (req, res) => {
    const { address } = req.params;

    return cacheService.fetchUserAvailablePerches(address).then(
        (data) => res.status(200).json({ data }),
        (error) => {
            logError(error, '[ERROR][GET AVAILABLE PERCHES]');
            httpClientErrorHandler(error, res);
        },
    );
});

addressItemsRouter.get('/:address/items', addressGuard, async (req, res) => {
    const { address } = req.params;
    const sort = parseSort(req);
    const onlyAvailable = Boolean(req.query.onlyAvailable);

    return cacheService.fetchUserItems(address, { onlyAvailable }, sort).then(
        (data) => res.status(200).json({ data }),
        (error) => {
            logError(error, '[ERROR][GET ITEMS]');
            httpClientErrorHandler(error, res);
        },
    );
});

export default addressItemsRouter;
