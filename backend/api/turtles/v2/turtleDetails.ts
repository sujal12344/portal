import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';
import express from 'express';
import cacheService from '../../../services/CacheService';

const turtlesDetailsRouter = express.Router();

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
