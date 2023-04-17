import express from 'express';
import cacheService from '../../../services/CacheService';
import { logError } from '$shared/services/log';
import { httpClientErrorHandler } from '$shared/domain/exceptions';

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
