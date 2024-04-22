import express from 'express';

import { logError } from '$shared/services/log';
import { httpClientErrorHandler } from '$shared/domain/exceptions';

import farmingService from '../../../services/LegacyFarmingService';
import veggFarmingService from '../../../services/VeggFarmingService';
import warsService from '../../../services/WarsService';

const itemsRoutes = express.Router();

const perchesOwened = (service) => async (req, res) => {
    const { address } = req.params;

    try {
        const perchesAvailable = await service.getEmptyPerches(address);
        res.json({ available: perchesAvailable });
    } catch (e) {
        logError(e, '[ERROR][GET AVAILABLE PERCHES]', address);
        httpClientErrorHandler(e, res);
    }
};

itemsRoutes.get('/:address/perches', perchesOwened(farmingService));
itemsRoutes.get('/:address/vperches', perchesOwened(veggFarmingService));

/*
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
*/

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
