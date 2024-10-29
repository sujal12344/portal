import express from 'express';

import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';

import cacheService from '../../../services/CacheService';

const felinesDetailsRouter = express.Router();

felinesDetailsRouter.get('/:assetId/connections', (req, res) => {
    const { assetId } = req.params;

    return cacheService.fetchFelinesConnections({ assetId }).then(
        (data) => res.status(200).json({ data: data[assetId] ?? [] }),
        (error) => {
            logError(error, '[ERROR][GET FELINE CONNECTIONS]', assetId);
            httpClientErrorHandler(error, res);
        },
    );
});

felinesDetailsRouter.get('/:assetId', (req, res) => {
    const { assetId } = req.params;

    return cacheService.fetchFeline(assetId).then(
        (entity) => res.status(200).json({ entity }),
        (error) => {
            logError(error, '[ERROR][GET FELINE]', assetId);
            httpClientErrorHandler(error, res);
        },
    );
});

export default felinesDetailsRouter;
