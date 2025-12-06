import { privateKey, signBytes, stringToBytes } from '@waves/ts-lib-crypto';
import axios from 'axios';
import express from 'express';

import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';

import babyDuckService from '../../services/BabyDuckService';
import duckHuntService from '../../services/DuckHuntService';
import ducklingsService from '../../services/DucklingsService';
import { getBaseUrl } from '../../services/CacheService/common';
import { extractCacheHeight, validateCacheFreshness } from '../../utils/validateCacheFreshness';

const ducklingsRoutes = express.Router();

ducklingsRoutes.get('/feed/:address', async (req, res) => {
    const { address } = req.params;
    const baseUrl = await duckHuntService.getBaseUrl();

    try {
        try {
            const cacheBaseUrl = await getBaseUrl();
            const healthResp = await axios.get(`${cacheBaseUrl}/health`);
            const cacheHeight = extractCacheHeight(healthResp.headers);
            if (cacheHeight !== null) {
                const isFresh = await validateCacheFreshness(cacheHeight);
                if (!isFresh) {
                    return res.json({ userNonce: 0, signature: '', maxToFeed: 0 });
                }
            }
        } catch (_) {}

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
