import express, { Request } from 'express';

import { getAddress } from '$shared/domain/constants';
import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';

import addressGuard from '../../../middlewares/address-guard';
import cacheService from '../../../services/CacheService';
import eaglesService from '../../../services/EaglesService';
import { parseBoolean, parsePagination, parseSort, parseStringArray } from '../../../utils';

const addressEaglesRouter = express.Router();

const STAKING_CONTRACTS = {
    farming: getAddress('EAGLES_FARMING_DAPP'),
};

const parseFilters = (req: Request): { on: string[] } => {
    const stakedOn = parseStringArray(req.query.on);
    return {
        on: stakedOn.map((contract) => STAKING_CONTRACTS[contract] || contract),
    };
};

addressEaglesRouter.get('/:address/eagles/locked', addressGuard, async (req, res) => {
    const { address } = req.params;
    const { on } = parseFilters(req);
    const { page, size } = parsePagination(req);
    const sort = parseSort(req);

    try {
        const eagles = await eaglesService.fetchEaglesOnAddress(address, { on, page, size }, sort);

        return res.status(200).json({ data: eagles, error: null });
    } catch (error) {
        logError(error, '[ERROR][GET LOCKED EAGLES]', address);
        httpClientErrorHandler(error, res);
    }
});

addressEaglesRouter.get('/:address/eagles', addressGuard, async (req, res) => {
    const { address } = req.params;
    const { page, size } = parsePagination(req);
    const sort = parseSort(req);
    const canBreed = parseBoolean(req.query.canBreed);
    const generation = req.query.generation as string | undefined;

    try {
        const eagles = await eaglesService.fetchEaglesOnAddress(
            address,
            { unlocked: true, page, size, canBreed, generation },
            sort,
        );

        return res.status(200).json({ data: eagles, error: null });
    } catch (error) {
        logError(error, '[ERROR][GET EAGLES]', address);
        httpClientErrorHandler(error, res);
    }
});

addressEaglesRouter.get('/:address/eagles/rentedByMe', addressGuard, async (req, res) => {
    const { address } = req.params;
    const { page, size } = parsePagination(req);
    const sort = parseSort(req);

    try {
        const eagles = await cacheService.fetchUsersEagles(address, { rentedByMe: true, page, size }, sort);
        return res.status(200).json({ data: eagles, error: null });
    } catch (error) {
        logError(error, '[ERROR][GET RENTED EAGLES]', address);
        httpClientErrorHandler(error, res);
    }
});

export default addressEaglesRouter;
