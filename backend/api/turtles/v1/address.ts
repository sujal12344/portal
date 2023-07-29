import express from 'express';

import type { ITurtlesDetails } from '$shared/types';
import { logError } from '$shared/services/log';

import turtlesService from '../../../services/TurtlesService';

const turtlesOnAddressRoutes = express.Router();

turtlesOnAddressRoutes.get('/address/:address', async (req, res) => {
    const { address } = req.params;

    const turtles = await turtlesService
        .getReadyTurtles(address, {
            getOnSale: true,
            getCanBreedStatus: true,
            getFarmingRewards: true,
            getAchievements: true,
        })
        .catch((e): ITurtlesDetails[] => {
            logError(e, '[ERROR][TURTLES ON ADDRESS]', address);
            return [];
        });
    if (turtles.length === 0) {
        return res.json([]);
    }

    res.json(turtles);
});

export default turtlesOnAddressRoutes;
