import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';
import addressGuard from '../../../middlewares/address-guard';
import cacheService from '../../../services/CacheService';
import express, { Request } from 'express';

const addressAnimalsRouter = express.Router();

addressAnimalsRouter.get('/:address/has-animals', addressGuard, async (req: Request, res) => {
    const { address } = req.params;

    try {
        const data = await cacheService.userHasAnimals(address);
        return res.status(200).json({ data, error: null });
    } catch (err) {
        logError(err, '[ERROR][GET HAS ANIMALS]', address);
        httpClientErrorHandler(err, res);
    }
});

export default addressAnimalsRouter;
