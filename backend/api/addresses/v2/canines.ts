import express, { Request } from 'express';

import { getAddress } from '$shared/domain/constants';
import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';

import addressGuard from '../../../middlewares/address-guard';
import cacheService from '../../../services/CacheService';
import caninesService from '../../../services/CaninesService';
import { parseBoolean, parsePagination, parseSort, parseStringArray, parseUnlocked } from '../../../utils';

const addressCaninesRouter = express.Router();

const STAKING_CONTRACTS = {
    farming: getAddress('CANINES_FARMING_DAPP'),
};

const parseFilters = (req: Request): { on: string[] } => {
    const stakedOn = parseStringArray(req.query.on);
    return {
        on: stakedOn.map((contract) => STAKING_CONTRACTS[contract] || contract),
    };
};

addressCaninesRouter.get('/:address/canines/locked', addressGuard, async (req, res) => {
    const { address } = req.params;
    const { on } = parseFilters(req);
    const { page, size } = parsePagination(req);
    // const details: boolean = parseDetails(req);
    const sort = parseSort(req);
    const unlocked = parseUnlocked(req);
    try {
        const canines = await caninesService.fetchCaninesOnAddress(address, { on, page, size, unlocked }, sort);

        return res.status(200).json({ data: canines, error: null });
    } catch (error) {
        logError(error, '[ERROR][GET LOCKED CANINES]', address);
        httpClientErrorHandler(error, res);
    }
});

addressCaninesRouter.get('/:address/canines', addressGuard, async (req, res) => {
    const { address } = req.params;
    const { page, size } = parsePagination(req);
    const sort = parseSort(req);
    const canBreed = parseBoolean(req.query.canBreed);
    const generation = req.query.generation as string | undefined;

    try {
        const canines = await caninesService.fetchCaninesOnAddress(
            address,
            { unlocked: true, page, size, canBreed, generation },
            sort,
        );

        return res.status(200).json({ data: canines, error: null });
    } catch (error) {
        logError(error, '[ERROR][GET CANINES]', address);
        httpClientErrorHandler(error, res);
    }
});

addressCaninesRouter.get('/:address/canines/rentedByMe', addressGuard, async (req, res) => {
    const { address } = req.params;
    const { page, size } = parsePagination(req);
    const sort = parseSort(req);

    try {
        const canines = await cacheService.fetchUsersCanines(address, { rentedByMe: true, page, size }, sort);
        return res.status(200).json({ data: canines, error: null });
    } catch (error) {
        logError(error, '[ERROR][GET RENTED CANINES]', address);
        httpClientErrorHandler(error, res);
    }
});

export default addressCaninesRouter;
