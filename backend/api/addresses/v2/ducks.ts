import express, { Request } from 'express';

import { getAddress } from '$shared/domain/constants';
import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';

import addressGuard from '../../../middlewares/address-guard';
import ducksService from '../../../services/DucksService';
import {
    parseBoolean,
    parseBooleanString,
    parseDetails,
    parsePagination,
    parseSort,
    parseStringArray,
    parseUnlocked,
} from '../../../utils';

const addressDucksRouter = express.Router();

const STAKING_CONTRACTS = {
    auction: getAddress('AUCTION_DAPP'),
    wars: getAddress('MANTLE_DAPP'),
    hunt: getAddress('HUNT_DAPP'),
    rent: getAddress('RENT_DAPP_ADDRESS'),
    veggFarming: getAddress('VEGG_FARMING_DAPP'),
    farming: getAddress('DUCK_FARMING_DAPP'),
    duckHouse: getAddress('DUCK_HOUSE_DAPP'),
    megaDuckHouse: getAddress('MEGA_DUCK_HOUSE_DAPP'),
    xmasStble: getAddress('XMAS_STBLE_DAPP'),
};

const parseFilters = (req: Request): { on: string[] } => {
    const stakedOn = parseStringArray(req.query.on);
    return {
        on: stakedOn.map((contract) => STAKING_CONTRACTS[contract] || contract),
    };
};

addressDucksRouter.get('/:address/ducks/locked', addressGuard, async (req, res) => {
    const { address } = req.params;
    const { on } = parseFilters(req);
    const { page, size } = parsePagination(req);
    const details: boolean = parseDetails(req);
    const huntDetails: boolean = parseBooleanString(req, 'huntDetails');
    const unlocked = parseUnlocked(req);
    const sort = parseSort(req);

    try {
        const ducks = await ducksService.fetchDucksOnAddress(
            address,
            { on, page, size, details, unlocked, huntDetails },
            sort,
        );

        return res.status(200).json({ data: ducks, error: null });
    } catch (error) {
        logError(error, '[ERROR][GET LOCKED DUCKS]', address);
        httpClientErrorHandler(error, res);
    }
});

addressDucksRouter.get('/:address/ducks', addressGuard, async (req, res) => {
    const { address } = req.params;
    const { page, size } = parsePagination(req);
    const sort = parseSort(req);
    const details: boolean = parseDetails(req);
    const huntDetails: boolean = parseBooleanString(req, 'huntDetails');
    const canBreed = parseBoolean(req.query.canBreed);
    const generation = req.query.generation as string | undefined;

    try {
        const ducks = await ducksService.fetchDucksOnAddress(
            address,
            { unlocked: true, page, size, details, huntDetails, canBreed, generation },
            sort,
        );

        return res.status(200).json({ data: ducks, error: null });
    } catch (error) {
        logError(error, '[ERROR][GET DUCKS]', address);
        httpClientErrorHandler(error, res);
    }
});

addressDucksRouter.get('/:address/ducks/rentedByMe', addressGuard, async (req, res) => {
    const { address } = req.params;
    const { page, size } = parsePagination(req);
    const sort = parseSort(req);
    const huntDetails: boolean = parseBooleanString(req, 'huntDetails');

    try {
        const ducks = await ducksService.fetchDucksOnAddress(
            address,
            { rentedByMe: true, page, size, details: false, huntDetails },
            sort,
        );
        return res.status(200).json({ data: ducks, error: null });
    } catch (error) {
        logError(error, '[ERROR][GET RENTED DUCKS]', address);
        httpClientErrorHandler(error, res);
    }
});

export default addressDucksRouter;
