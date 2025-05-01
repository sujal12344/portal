import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';
import cacheService from '../../services/CacheService';

import express, { Request } from 'express';

const allAnimalsRouter = express.Router();

allAnimalsRouter.get('/jackpots', async (req: Request, res) => {
    const { address } = req.params;

    try {
        const data = await cacheService.getAllJackpots();
        return res.status(200).json({ data, error: null });
    } catch (err) {
        logError(err, '[ERROR][GET ALL JACKPOTS]', address);
        httpClientErrorHandler(err, res);
    }
});

export default allAnimalsRouter;
