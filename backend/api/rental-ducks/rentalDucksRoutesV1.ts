import express from 'express';

import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';
import { Sort } from '$shared/types';
import { RentalDuckStatus, RentalplaceView } from '$shared/types/marketplaces';
import cacheService from '../../services/CacheService';

const rentalDucksRoutes = express.Router();

rentalDucksRoutes.get('/', async (req, res) => {
    try {
        const { query } = req;
        const sort = query?.sort as Sort;
        query.owner = query.userAddress;
        if (query.activeTab === RentalplaceView.OFFERS) {
            query.status = RentalDuckStatus.IDLE;
        }

        delete query.activeTab;
        delete query.userAddress;

        const rentalDucks = await cacheService.fetchRentalDucks(query, sort);
        res.status(200).json(rentalDucks);
    } catch (error) {
        logError(error, '[ERROR][GET RENTAL DUCKS]');
        httpClientErrorHandler(error, res);
    }
});

rentalDucksRoutes.get('/:duckId', async (req, res) => {
    try {
        const { duckId } = req.params;
        const rentalDucks = await cacheService.fetchOneRentalDuck(duckId);
        res.status(200).json(rentalDucks);
    } catch (error) {
        logError(error, '[ERROR][GET ONE RENTAL DUCK]');
        httpClientErrorHandler(error, res);
    }
});

export default rentalDucksRoutes;
