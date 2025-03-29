import express, { Request } from 'express';

import { getAddress } from '$shared/domain/constants';
import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';

import addressGuard from '../../../middlewares/address-guard';
import cacheService from '../../../services/CacheService';
import felinesService from '../../../services/FelinesService';
import { parseBoolean, parsePagination, parseSort, parseStringArray, parseUnlocked } from '../../../utils';

const addressFelinesRouter = express.Router();

const STAKING_CONTRACTS = {
    farming: getAddress('FELINES_FARMING_DAPP'),
};

const parseFilters = (req: Request): { on: string[] } => {
    const stakedOn = parseStringArray(req.query.on);
    return {
        on: stakedOn.map((contract) => STAKING_CONTRACTS[contract] || contract),
    };
};

addressFelinesRouter.get('/:address/felines/locked', addressGuard, async (req, res) => {
    const { address } = req.params;
    const { on } = parseFilters(req);
    const { page, size } = parsePagination(req);
    const sort = parseSort(req);
    const unlocked = parseUnlocked(req);

    try {
        const felines = await felinesService.fetchFelinesOnAddress(address, { on, page, size, unlocked }, sort);

        return res.status(200).json({ data: felines, error: null });
    } catch (error) {
        logError(error, '[ERROR][GET LOCKED FELINES]', address);
        httpClientErrorHandler(error, res);
    }
});

addressFelinesRouter.get('/:address/felines', addressGuard, async (req, res) => {
    const { address } = req.params;
    const { page, size } = parsePagination(req);
    const sort = parseSort(req);
    const canBreed = parseBoolean(req.query.canBreed);
    const generation = req.query.generation as string | undefined;

    try {
        const felines = await felinesService.fetchFelinesOnAddress(
            address,
            { unlocked: true, page, size, canBreed, generation },
            sort,
        );

        return res.status(200).json({ data: felines, error: null });
    } catch (error) {
        logError(error, '[ERROR][GET FELINES]', address);
        httpClientErrorHandler(error, res);
    }
});

addressFelinesRouter.get('/:address/felines/rentedByMe', addressGuard, async (req, res) => {
    const { address } = req.params;
    const { page, size } = parsePagination(req);
    const sort = parseSort(req);

    try {
        const felines = await cacheService.fetchUsersFelines(address, { rentedByMe: true, page, size }, sort);
        return res.status(200).json({ data: felines, error: null });
    } catch (error) {
        logError(error, '[ERROR][GET RENTED FELINES]', address);
        httpClientErrorHandler(error, res);
    }
});

export default addressFelinesRouter;
