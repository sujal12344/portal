import express, { Request } from 'express';

import { getAddress } from '$shared/domain/constants';
import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';

import addressGuard from '../../../middlewares/address-guard';
import cacheService from '../../../services/CacheService';
import mutantsService from '../../../services/MutantsService';
import { parsePagination, parseSort, parseStringArray, parseUnlocked } from '../../../utils';

const addressMutantsRouter = express.Router();

const STAKING_CONTRACTS = {
    farming: getAddress('MUTANTS_FARMING_DAPP'),
};

const parseFilters = (req: Request): { on: string[] } => {
    const stakedOn = parseStringArray(req.query.on);
    return {
        on: stakedOn.map((contract) => STAKING_CONTRACTS[contract] || contract),
    };
};

addressMutantsRouter.get('/:address/mutants/locked', addressGuard, async (req, res) => {
    const { address } = req.params;
    const { on } = parseFilters(req);
    const { page, size } = parsePagination(req);
    // const details: boolean = parseDetails(req);
    const sort = parseSort(req);
    const unlocked = parseUnlocked(req);
    try {
        const mutants = await mutantsService.fetchMutantsOnAddress(address, { on, page, size, unlocked }, sort);

        return res.status(200).json({ data: mutants, error: null });
    } catch (error) {
        logError(error, '[ERROR][GET LOCKED MUTANTS]', address);
        httpClientErrorHandler(error, res);
    }
});

addressMutantsRouter.get('/:address/mutants', addressGuard, async (req, res) => {
    const { address } = req.params;
    const { page, size } = parsePagination(req);
    const sort = parseSort(req);

    try {
        const mutants = await mutantsService.fetchMutantsOnAddress(address, { unlocked: true, page, size }, sort);

        return res.status(200).json({ data: mutants, error: null });
    } catch (error) {
        logError(error, '[ERROR][GET MUTANTS]', address);
        httpClientErrorHandler(error, res);
    }
});

addressMutantsRouter.get('/:address/mutants/rentedByMe', addressGuard, async (req, res) => {
    const { address } = req.params;
    const { page, size } = parsePagination(req);
    const sort = parseSort(req);

    try {
        const mutants = await cacheService.fetchUsersMutants(address, { rentedByMe: true, page, size }, sort);
        return res.status(200).json({ data: mutants, error: null });
    } catch (error) {
        logError(error, '[ERROR][GET RENTED MUTANTS]', address);
        httpClientErrorHandler(error, res);
    }
});

export default addressMutantsRouter;
