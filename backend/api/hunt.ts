import { signBytes, stringToBytes } from '@waves/ts-lib-crypto';
import axios from 'axios';
import bodyParser from 'body-parser';
import express from 'express';

import { headersJson } from '$shared/constants';
import { decodeHuntShot } from '$shared/domain/hunt';
import { logError } from '$shared/services/log';
import { RopeStatusEnum } from '$shared/types/hunt';

import { httpClientErrorHandler } from '$shared/domain/exceptions';
import cacheService from '../services/CacheService';
import duckHuntService from '../services/DuckHuntService';
import ropeService from '../services/RopeService';

const removeCommonHeaders = (headers) => {
    const newHeaders = { ...headers };
    delete newHeaders['content-type'];
    delete newHeaders['accept-encoding'];
    delete newHeaders['user-agent'];
    delete newHeaders['content-length'];
    delete newHeaders['connection'];
    delete newHeaders['host'];
    return newHeaders;
};

const huntRouter = express.Router();

huntRouter.use(bodyParser.json({ limit: '50mb' }));

huntRouter.get('/v1/shot/:eggId', async (req, res) => {
    const url = req.originalUrl.replace('/api/hunt', '/api');

    const baseUrl = await duckHuntService.getBaseUrl();

    try {
        const { data, headers } = await axios.get(`${baseUrl}${url}`, {
            params: req.params,
            responseType: 'stream',
        });

        res.header('Content-Type', headers['content-type']);

        data.pipe(res);
    } catch (e) {
        logError(e, '[ERROR][GET_HUNT_SHOT]');
        httpClientErrorHandler(e, res);
    }
});

huntRouter.get('/v1/pets/:address', async (req, res) => {
    const { address } = req.params;
    const baseUrl = await duckHuntService.getBaseUrl();

    try {
        const { data } = await axios.get(`${baseUrl}/api/v1/pets/${address}`, {
            params: req.params,
        });

        return res.json(data);
    } catch (e) {
        logError(e, '[ERROR][GET PETS]');
        httpClientErrorHandler(e, res);
    }
});

huntRouter.get('/v1/ducks/stats', async (req, res) => {
    const url = req.originalUrl.replace('/api/hunt', '/api');
    const { ducks } = req.body;
    try {
        const ducksProps = await cacheService
            .fetchDucksProps({ assetId: ducks.map((duck) => duck.assetId) })
            .catch((e) => {
                logError(e, '[ERROR][GET DUCK PROPS]');
                return {};
            });
        const baseUrl = await duckHuntService.getBaseUrl();

        const { data } = await axios.post(
            `${baseUrl}${url}`,
            {
                ducks: ducks.map((duck) => ({
                    ...duck,
                    huntPower: ducksProps[duck.assetId]?.rarity ?? 0,
                })),
            },
            headersJson,
        );
        return res.json(data);
    } catch (e) {
        logError(e, '[ERROR][POST_HUNT_DUCKS_STATS]');
        httpClientErrorHandler(e, res);
    }
});

huntRouter.post('/v1/shot', async (req, res) => {
    const url = req.originalUrl.replace('/api/hunt', '/api');
    const { imageBase64 } = req.body;
    const { image, hadSalt } = decodeHuntShot(imageBase64);

    const baseUrl = await duckHuntService.getBaseUrl();
    try {
        const { data } = await axios.post(
            `${baseUrl}${url}`,
            { ...req.body, imageBase64: image, hadSalt },
            headersJson,
        );

        return res.json(data);
    } catch (e) {
        logError(e, '[ERROR][PROXY_HUNT_POST_SHOT]');
        httpClientErrorHandler(e, res);
    }
});

huntRouter.post('/v1/gestures-detection', async (req, res) => {
    const url = req.originalUrl.replace('/api/hunt', '/api');
    const { imageBase64 } = req.body;
    const { image, hadSalt } = decodeHuntShot(imageBase64);

    const baseUrl = await duckHuntService.getBaseUrl();
    try {
        const { data } = await axios.post(
            `${baseUrl}${url}`,
            { ...req.body, imageBase64: image, hadSalt },
            headersJson,
        );

        return res.json(data);
    } catch (e) {
        logError(e, '[ERROR][PROXY_HUNT_GESTURES_DETECTION]');
        httpClientErrorHandler(e, res);
    }
});

huntRouter.get('/address/:address/egg/:eggId/rope', async (req, res) => {
    const { address, eggId } = req.params;

    const baseUrl = await duckHuntService.getBaseUrl();
    try {
        const ropedEgg = await ropeService.fetchRopedEgg(eggId, address);

        // Return success if egg already roped
        if (ropedEgg) {
            res.status(200).json({
                signature: '',
                ropePrice: 0,
                ropeStatus: RopeStatusEnum.Roped,
                distance: 0,
            });
            return;
        }
    } catch (e) {
        logError(e, '[ERROR][ROPED EGG]');
        httpClientErrorHandler(e, res);
    }

    try {
        const { data } = await axios.get(`${baseUrl}/api/v1/rope/egg/price/${eggId}/${address}`, {
            params: req.params,
        });

        const { ropePrice, ropeStatus, distance } = data;

        const distanceInteger = Math.round(Number(distance));
        const ropePriceInteger = Math.trunc(ropePrice * 1e8);

        const seed = process.env.GAME_TRANSFER_SEED;
        const toSign = stringToBytes(`${eggId};${ropePriceInteger};${distanceInteger}`);
        const signature = signBytes(seed, toSign);

        res.status(200).json({
            signature,
            ropePrice: ropePriceInteger,
            ropeStatus,
            distance: distanceInteger,
        });
    } catch (e) {
        logError(e, '[ERROR][ROPE EGG]');
        httpClientErrorHandler(e, res);
    }
});

huntRouter.get('/v1/ducks/:duckId/unlock-requests', async (req, res) => {
    const url = req.originalUrl.replace('/api/hunt', '/api');

    const baseUrl = await duckHuntService.getBaseUrl();
    try {
        const {
            data: { isAllowed },
        } = await axios.get<{ isAllowed: boolean }>(`${baseUrl}${url}`, {
            params: req.params,
        });

        if (!isAllowed) {
            return res.status(403).json({
                code: 403,
                message: 'Possible cheating behavior detected. Please contact support to resolve the issue.',
            });
        }

        const { duckId } = req.params;
        const seed = process.env.GAME_TRANSFER_SEED;
        const timestamp = Date.now();

        const toSign = stringToBytes(`${duckId};${timestamp};true`);
        const signature = signBytes(seed, toSign);

        return res.status(200).json({
            signature,
            timestamp,
        });
    } catch (e) {
        logError(e, '[ERROR][UNLOCK DUCK FROM HUNT]');
        httpClientErrorHandler(e, res);
    }
});

huntRouter.get('/*', async (req, res) => {
    const url = req.originalUrl.replace('/api/hunt', '/api');

    const baseUrl = await duckHuntService.getBaseUrl();

    const resolvedUrl = `${baseUrl}${url}`;
    try {
        const { data } = await axios.get(resolvedUrl, {
            headers: { ...headersJson.headers, ...removeCommonHeaders(req.headers) },
            params: req.params,
        });

        return res.json(data);
    } catch (e) {
        httpClientErrorHandler(e, res);
    }
});

huntRouter.post('/*', async (req, res) => {
    const url = req.originalUrl.replace('/api/hunt', '/api');

    const baseUrl = await duckHuntService.getBaseUrl();

    try {
        const { data } = await axios.post(`${baseUrl}${url}`, req.body, {
            headers: { ...headersJson.headers, ...removeCommonHeaders(req.headers) },
        });

        return res.json(data);
    } catch (e) {
        httpClientErrorHandler(e, res);
    }
});

huntRouter.patch('/*', async (req, res) => {
    const url = req.originalUrl.replace('/api/hunt', '/api');

    const baseUrl = await duckHuntService.getBaseUrl();

    try {
        const { data } = await axios.patch(`${baseUrl}${url}`, req.body, {
            headers: { ...headersJson.headers, ...removeCommonHeaders(req.headers) },
        });

        return res.json(data);
    } catch (e) {
        httpClientErrorHandler(e, res);
    }
});

export default huntRouter;
