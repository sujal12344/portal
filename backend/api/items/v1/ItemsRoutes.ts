import express from 'express';

import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';

import veggFarmingService from '../../../services/VeggFarmingService';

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

export default itemsRoutes;
