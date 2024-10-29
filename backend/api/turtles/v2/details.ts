import express from 'express';

import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';

import cacheService from '../../../services/CacheService';

const turtlesDetailsRouter = express.Router();

turtlesDetailsRouter.get('/:assetId/connections', (req, res) => {
    const { assetId } = req.params;

    return cacheService.fetchTurtlesConnections({ assetId }).then(
        (data) => res.status(200).json({ data: data[assetId] ?? [] }),
        (error) => {
            logError(error, '[ERROR][GET DUCK CONNECTIONS]', assetId);
            httpClientErrorHandler(error, res);
        },
    );
});

turtlesDetailsRouter.get('/:assetId', (req, res) => {
    const { assetId } = req.params;
    return cacheService.fetchTurtle(assetId).then(
        (entity) => res.status(200).json({ entity }),
        (error) => {
            logError(error, '[ERROR][GET TURTLE]', assetId);
            httpClientErrorHandler(error, res);
        },
    );
});

export default turtlesDetailsRouter;
