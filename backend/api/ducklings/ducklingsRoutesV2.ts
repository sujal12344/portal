import { privateKey, signBytes, stringToBytes } from '@waves/ts-lib-crypto';
import express from 'express';
import axios from 'axios';

import { logError } from '$shared/services/log';
import { httpClientErrorHandler } from '$shared/domain/exceptions';

import babyDuckService from '../../services/BabyDuckService';
import ducklingsService from '../../services/DucklingsService';
import duckHuntService from '../../services/DuckHuntService';

const ducklingsRoutes = express.Router();

ducklingsRoutes.get('/feed/:address', async (req, res) => {
    const { address } = req.params;
    const baseUrl = await duckHuntService.getBaseUrl();

    try {
        const { data } = await axios.get(`${baseUrl}/api/v1/feed/limit/${address}`, {
            params: req.params,
        });
        const { limit: maxToFeed } = data;

        if (maxToFeed <= 0) {
            return res.json({
                userNonce: null,
                signature: null,
                maxToFeed: 0,
            });
        }

        const userNonce = await babyDuckService.getUserNonceForFeed(address);

        const seed = process.env.GAME_TRANSFER_SEED;
        const toSign = stringToBytes(`${maxToFeed};${userNonce};${address}`);
        const signature = signBytes({ privateKey: privateKey(seed) }, toSign);

        return res.json({
            userNonce,
            signature,
            maxToFeed,
        });
    } catch (e) {
        logError(e, '[ERROR][GET FEED LIMIT]', address);
        httpClientErrorHandler(e, res);
    }
});

ducklingsRoutes.get('/faulty', async (req, res) => {
    try {
        const { data } = await ducklingsService.fetchFaultyDuckling();
        return res.status(200).json({
            entity: data,
        });
    } catch (e) {
        logError(e, '[ERROR][GET FAULTY DUCKLING]');
        httpClientErrorHandler(e, res);
    }
});

ducklingsRoutes.get('/:ducklingId', async (req, res) => {
    const { ducklingId } = req.params;

    try {
        const duckling = await ducklingsService.fetchDuckling(ducklingId);

        return res.status(200).json({
            entity: duckling,
        });
    } catch (e) {
        logError(e, '[ERROR][GET DUCKLING]', ducklingId);
        httpClientErrorHandler(e, res);
    }
});

export default ducklingsRoutes;
