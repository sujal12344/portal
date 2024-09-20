import express from 'express';
import type { ParsedQs } from 'qs';

import { logError } from '$shared/services/log';
import { httpClientErrorHandler } from '$shared/domain/exceptions';

import turtlesService from '../../../services/TurtlesService';

const TurtleDetailsRoutes = express.Router();

const isString = (val: unknown): val is string => typeof val === 'string';

const parseStringArray = (query: string | ParsedQs | Array<string | ParsedQs>): string[] => {
    if (typeof query === 'string') {
        return [query];
    }
    if (Array.isArray(query)) {
        return query.filter(isString);
    }

    return [];
};

// TurtleDetailsRoutes.get('/:address/turtles', async (req, res) => {
//     const { address } = req.params;

//     try {
//         const withStakedOn = parseStringArray(req.query.withStakedOn);
//         const withParam = parseStringArray(req.query.with);
//         const free = withStakedOn.includes('none');
//         const onSale = withStakedOn.includes('auction');
//         const inFarming = withStakedOn.includes('farming');
//         const withBreedStatus = withParam.includes('breedStatus');
//         const withFarmingStats = withParam.includes('farmingStats');
//         const withAchievements = withParam.includes('achievements');

//         const turtles = await turtlesService.getReadyAnimals(address, {
//             getFreeAnimals: free,
//             getOnSale: onSale,
//             getCanBreedStatus: withBreedStatus,
//             getFarmingRewards: withFarmingStats,
//             getAchievements: withAchievements,
//             getOnFarming: inFarming,
//         });

//         res.status(200).json(turtles);
//     } catch (e) {
//         logError(e, '[GET_TURTLES_API][ERROR]', address);
//         httpClientErrorHandler(e, res);
//     }
// });

TurtleDetailsRoutes.get('/:address/turtles/farming', async (req, res) => {
    const { address } = req.params;

    try {
        const withStakedOn = parseStringArray(req.query.withStakedOn);
        const inFarming = withStakedOn.includes('farming');

        const turtles = await turtlesService.getReadyAnimals(address, {
            getOnFarming: inFarming,
        });

        res.status(200).json(turtles);
    } catch (e) {
        logError(e, '[GET_TURTLES_API][ERROR]', address);
        httpClientErrorHandler(e, res);
    }
});

export default TurtleDetailsRoutes;
