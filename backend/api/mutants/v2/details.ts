import express from 'express';

import { logError } from '$shared/services/log';
import { httpClientErrorHandler } from '$shared/domain/exceptions';

import cacheService from '../../../services/CacheService';

const mutantsDetailsRouter = express.Router();

mutantsDetailsRouter.get('/:assetId/connections', (req, res) => {
    const { assetId } = req.params;

    return cacheService.fetchMutantsConnections({ assetId }).then(
        (data) => res.status(200).json({ data: data[assetId] ?? [] }),
        (error) => {
            logError(error, '[ERROR][GET MUTANT CONNECTIONS]', assetId);
            httpClientErrorHandler(error, res);
        },
    );
});

mutantsDetailsRouter.get('/:assetId', (req, res) => {
    const { assetId } = req.params;

    return cacheService.fetchMutant(assetId).then(
        (entity) => res.status(200).json({ entity }),
        (error) => {
            logError(error, '[ERROR][GET MUTANT]', assetId);
            httpClientErrorHandler(error, res);
        },
    );
});

export default mutantsDetailsRouter;
