import express, { Request } from 'express';

import { getAddress } from '$shared/domain/constants';
import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';

import addressGuard from '../../../middlewares/address-guard';
import cacheService from '../../../services/CacheService';
import turtlesService from '../../../services/TurtlesService';
import { parseBoolean, parsePagination, parseSort, parseStringArray, parseUnlocked } from '../../../utils';

const addressTurtlesRouter = express.Router();

const STAKING_CONTRACTS = {
    farming: getAddress('TURTLES_FARMING_DAPP'),
};

const parseFilters = (req: Request): { on: string[] } => {
    const stakedOn = parseStringArray(req.query.on);
    return {
        on: stakedOn.map((contract) => STAKING_CONTRACTS[contract] || contract),
    };
};

addressTurtlesRouter.get('/:address/turtles/locked', addressGuard, async (req, res) => {
    const { address } = req.params;
    const { on } = parseFilters(req);
    const { page, size } = parsePagination(req);
    const unlocked = parseUnlocked(req);
    // const details: boolean = parseDetails(req);
    const sort = parseSort(req);
    try {
        const turtles = await turtlesService.fetchTurtlesOnAddress(address, { on, page, size, unlocked }, sort);

        return res.status(200).json({ data: turtles, error: null });
    } catch (error) {
        logError(error, '[ERROR][GET LOCKED TURTLES]', address);
        httpClientErrorHandler(error, res);
    }
});

addressTurtlesRouter.get('/:address/turtles', addressGuard, async (req, res) => {
    const { address } = req.params;
    const { page, size } = parsePagination(req);
    const sort = parseSort(req);
    const canBreed = parseBoolean(req.query.canBreed);
    const generation = req.query.generation as string | undefined;

    try {
        const turtles = await turtlesService.fetchTurtlesOnAddress(
            address,
            { unlocked: true, page, size, canBreed, generation },
            sort,
        );

        return res.status(200).json({ data: turtles, error: null });
    } catch (error) {
        logError(error, '[ERROR][GET TURTLES]', address);
        httpClientErrorHandler(error, res);
    }
});

addressTurtlesRouter.get('/:address/turtles/rentedByMe', addressGuard, async (req, res) => {
    const { address } = req.params;
    const { page, size } = parsePagination(req);
    const sort = parseSort(req);

    try {
        const turtles = await cacheService.fetchUsersTurtles(address, { rentedByMe: true, page, size }, sort);
        return res.status(200).json({ data: turtles, error: null });
    } catch (error) {
        logError(error, '[ERROR][GET RENTED TURTLES]', address);
        httpClientErrorHandler(error, res);
    }
});

export default addressTurtlesRouter;
