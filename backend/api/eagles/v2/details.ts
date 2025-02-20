import express from 'express';

import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';

import cacheService from '../../../services/CacheService';

const eaglesDetailsRouter = express.Router();

eaglesDetailsRouter.get('/:assetId/connections', (req, res) => {
    const { assetId } = req.params;

    return cacheService.fetchEaglesConnections({ assetId }).then(
        (data) => res.status(200).json({ data: data[assetId] ?? [] }),
        (error) => {
            logError(error, '[ERROR][GET EAGLE CONNECTIONS]', assetId);
            httpClientErrorHandler(error, res);
        },
    );
});

eaglesDetailsRouter.get('/:assetId', (req, res) => {
    const { assetId } = req.params;

    return cacheService.fetchEagle(assetId).then(
        (entity) => res.status(200).json({ entity }),
        (error) => {
            logError(error, '[ERROR][GET EAGLE]', assetId);
            httpClientErrorHandler(error, res);
        },
    );
});

export default eaglesDetailsRouter;
