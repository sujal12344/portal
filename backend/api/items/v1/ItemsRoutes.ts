import express from 'express';

import { logError } from '$shared/services/log';
import { httpClientErrorHandler } from '$shared/domain/exceptions';

import farmingService from '../../../services/FarmingService';
import warsService from '../../../services/WarsService';

const itemsRoutes = express.Router();

itemsRoutes.get('/:address/perches', async (req, res) => {
    const { address } = req.params;

    try {
        const perchesAvailable = await farmingService.getEmptyPerches(address);

        res.json({ available: perchesAvailable });
    } catch (e) {
        logError(e, '[ERROR][GET AVAILABLE PERCHES]', address);
        httpClientErrorHandler(e, res);
    }
});

itemsRoutes.get('/:address/mantles', async (req, res) => {
    const { address } = req.params;

    try {
        const mantlesAvailable = await warsService.getFreeMantles(req.params.address);

        res.json({ available: mantlesAvailable });
    } catch (e) {
        logError(e, '[ERROR][GET AVAILABLE MANTLES]', address);
        httpClientErrorHandler(e, res);
    }
});

export default itemsRoutes;
