import express from 'express';
import type { ParsedQs } from 'qs';

import { logError } from '$shared/services/log';
import { httpClientErrorHandler } from '$shared/domain/exceptions';

import ducksService from '../../../services/DucksService';

const DuckDetailsRoutes = express.Router();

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

DuckDetailsRoutes.get('/:address/ducks', async (req, res) => {
    const { address } = req.params;

    try {
        const withStakedOn = parseStringArray(req.query.withStakedOn);
        const withParam = parseStringArray(req.query.with);
        const free = withStakedOn.includes('none');
        const onSale = withStakedOn.includes('auction');
        const inDuckWars = withStakedOn.includes('duckWars');
        const inMetarace = withStakedOn.includes('metarace');
        const inHunt = withStakedOn.includes('hunt');
        const inRental = withStakedOn.includes('rental');
        const isRented = withStakedOn.includes('rented');
        const inFarming = withStakedOn.includes('farming');
        const inLegacyFarming = withStakedOn.includes('legacyFarming');
        const inVeggFarming = withStakedOn.includes('veggFarming');
        const withBreedStatus = withParam.includes('breedStatus');
        const withFarmingStats = withParam.includes('farmingStats');
        const withAchievements = withParam.includes('achievements');
        const withAllRentedDucks = withParam.includes('rentedDuck');

        const ducks = await ducksService.getReadyDucks(address, {
            getFreeDucks: free,
            getOnSale: onSale,
            getCanBreedStatus: withBreedStatus,
            getFarmingRewards: withFarmingStats,
            getAchievements: withAchievements,
            getInWarsDucks: inDuckWars,
            getOnMetarace: inMetarace,
            getOnFarming: inFarming,
            getOnLegacyFarming: inLegacyFarming,
            getOnVeggFarming: inVeggFarming,
            getOnHunt: inHunt,
            getOnRental: inRental,
            getRented: isRented,
            getAllRentedDucks: withAllRentedDucks,
        });

        res.status(200).json(ducks);
    } catch (e) {
        logError(e, '[GET_DUCKS_API][ERROR]', address);
        httpClientErrorHandler(e, res);
    }
});

DuckDetailsRoutes.get('/:address/ducks/hunt', async (req, res) => {
    const { address } = req.params;

    try {
        const withStakedOn = parseStringArray(req.query.withStakedOn);
        const inHunt = withStakedOn.includes('hunt');

        const ducks = await ducksService.getReadyDucks(address, {
            getOnHunt: inHunt,
        });

        const response = ducks.filter((duck) => duck.world === 'hunt');

        return res.status(200).json(response);
    } catch (e) {
        logError(e, '[GET_DUCKS_API][ERROR]', address);
        httpClientErrorHandler(e, res);
    }
});

export default DuckDetailsRoutes;
