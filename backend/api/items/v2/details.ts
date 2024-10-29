import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';
import express from 'express';
import cacheService from '../../../services/CacheService';

const itemDetailsRouter = express.Router();

itemDetailsRouter.get('/:assetId', (req, res) => {
    const { assetId } = req.params;

    return cacheService.fetchItem(assetId).then(
        (entity) => res.status(200).json({ entity }),
        (error) => {
            logError(error, '[ERROR][GET ITEM]', assetId);
            httpClientErrorHandler(error, res);
        },
    );
});

export default itemDetailsRouter;
