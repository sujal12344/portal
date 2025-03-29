import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';
import addressGuard from '../../../middlewares/address-guard';
import cacheService from '../../../services/CacheService';
import Express from 'express';

const addressAuctionsRouter = Express.Router();

addressAuctionsRouter.get('/:address/bids', addressGuard, async (req, res) => {
    const { address } = req.params;

    try {
        const data = await cacheService.fetchUserOpenBids(address);
        return res.status(200).json({ data, error: null });
    } catch (err) {
        logError(err, '[ERROR][GET USER OPEN BIDS]', address);
        httpClientErrorHandler(err, res);
    }
});

export default addressAuctionsRouter;
