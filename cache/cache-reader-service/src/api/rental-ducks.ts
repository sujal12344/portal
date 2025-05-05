import express from 'express';

import { apiEntityResolver, apiListResolver, isSort } from '../domain/api';
import { getOneRentalDuck, getRentalDucks } from '../services/rental-ducks-services';
import getQueryParams from '../utils/getQueryParams';

const rentalDucksRouter = express.Router();

rentalDucksRouter.get('/rental-place', async (req, res) =>
    apiListResolver(async () => {
        const { sort, page, size, ...filters } = getQueryParams(req.query, {
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
            productivityFrom: { type: 'number' },
            productivityTo: { type: 'number' },
            rewardFrom: { type: 'number' },
            rewardTo: { type: 'number' },
            capacityFrom: { type: 'number' },
            capacityTo: { type: 'number' },
            dailyEggFrom: { type: 'number' },
            dailyEggTo: { type: 'number' },
            lockTimeInDays: { type: 'number[]' },
            owner: { type: 'string' },
            status: { type: 'string' },
        });

        return getRentalDucks(filters, sort, { page, size });
    }, res),
);

rentalDucksRouter.get('/rental-place/:duckId', async (req, res) => {
    const { duckId } = req.params;

    return apiEntityResolver(async () => {
        return getOneRentalDuck(duckId);
    }, res);
});

export default rentalDucksRouter;
