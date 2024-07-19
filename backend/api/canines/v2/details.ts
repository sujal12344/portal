import express from 'express';

import { logError } from '$shared/services/log';
import { httpClientErrorHandler } from '$shared/domain/exceptions';

import cacheService from '../../../services/CacheService';

const caninesDetailsRouter = express.Router();

caninesDetailsRouter.get('/:assetId/connections', (req, res) => {
    const { assetId } = req.params;

    return cacheService.fetchCaninesConnections({ assetId }).then(
        (data) => res.status(200).json({ data: data[assetId] ?? [] }),
        (error) => {
            logError(error, '[ERROR][GET DUCK CONNECTIONS]', assetId);
            httpClientErrorHandler(error, res);
        },
    );
});

caninesDetailsRouter.get('/:assetId', (req, res) => {
    const { assetId } = req.params;

    return cacheService.fetchCanine(assetId).then(
        (entity) => res.status(200).json({ entity }),
        (error) => {
            logError(error, '[ERROR][GET CANINE]', assetId);
            httpClientErrorHandler(error, res);
        },
    );
});

export default caninesDetailsRouter;
