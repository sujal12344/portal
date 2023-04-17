import express from 'express';

import { logError } from '$shared/services/log';
import { httpClientErrorHandler } from '$shared/domain/exceptions';

import cacheService from '../../../services/CacheService';

const ducksDetailsRouter = express.Router();

ducksDetailsRouter.get('/:assetId/connections', (req, res) => {
    const { assetId } = req.params;

    return cacheService.fetchDucksConnections({ assetId }).then(
        (data) => res.status(200).json({ data: data[assetId] ?? [] }),
        (error) => {
            logError(error, '[ERROR][GET DUCK CONNECTIONS]', assetId);
            httpClientErrorHandler(error, res);
        },
    );
});

ducksDetailsRouter.get('/:assetId', (req, res) => {
    const { assetId } = req.params;

    return cacheService.fetchDuck(assetId).then(
        (entity) => res.status(200).json({ entity }),
        (error) => {
            logError(error, '[ERROR][GET DUCK]', assetId);
            httpClientErrorHandler(error, res);
        },
    );
});

export default ducksDetailsRouter;
