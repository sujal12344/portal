import express from 'express';

import { apiEntityResolver, apiListResolver, isSort } from '../domain/api';
import {
    getDucks,
    getDucksConnections,
    getDucksOnSale,
    getDucksProps,
    getOneDuck,
    getOneDuckLight,
} from '../services/ducks-services';
import getQueryParams from '../utils/getQueryParams';

const ducksRouter = express.Router();

ducksRouter.get('/ducks', async (req, res) => {
    return apiListResolver(() => {
        const { sort, lockedOn, size, page, canBreed, generation } = getQueryParams(req.query, {
            lockedOn: { type: 'string[]' },
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
            canBreed: { type: 'boolean' },
            generation: { type: 'string' },
        });
        return getDucks({ lockedOn, canBreed, generation }, { size, page }, sort);
    }, res);
});

ducksRouter.get('/ducks/on-sale', async (req, res) => {
    return apiListResolver(() => {
        const { sort, size, page, assetIds } = getQueryParams(req.query, {
            sort: { type: isSort },
            assetIds: { type: 'string[]' },
            size: { type: 'number' },
            page: { type: 'number' },
        });
        return getDucksOnSale({ page, size }, sort, assetIds);
    }, res);
});

ducksRouter.get('/ducks/:duckId', async (req, res) => {
    const { duckId } = req.params;

    return apiEntityResolver(async () => {
        const start = Date.now();
        const duck = await getOneDuck(duckId);
        const end = Date.now();
        console.log(`Duck Execution time normal: ${end - start} ms`);
        return { entity: duck };
    }, res);
});

ducksRouter.get('/ducks/light/:duckId', async (req, res) => {
    const { duckId } = req.params;

    return apiEntityResolver(async () => {
        const start = Date.now();
        const duck = await getOneDuckLight(duckId);
        const end = Date.now();
        console.log(`Duck Execution time light: ${end - start} ms`);
        return { entity: duck };
    }, res);
});

ducksRouter.get('/ducks-props', async (req, res) => {
    return apiListResolver(async () => {
        const { assetId, lockedOn } = getQueryParams(req.query, {
            assetId: { type: 'string[]' },
            lockedOn: { type: 'string' },
        });

        const props = await getDucksProps({ assetIds: assetId, lockedOn });

        return {
            data: props,
            pagination: {
                page: 1,
                pageSize: props.length,
                totalSize: props.length,
            },
        };
    }, res);
});

ducksRouter.get('/ducks-connections', async (req, res) => {
    return apiListResolver(async () => {
        const { assetId, lockedOn } = getQueryParams(req.query, {
            assetId: { type: 'string[]' },
            lockedOn: { type: 'string' },
        });

        const connections = await getDucksConnections({ assetIds: assetId, lockedOn });

        return {
            data: connections,
            pagination: {
                page: 1,
                pageSize: connections.length,
                totalSize: connections.length,
            },
        };
    }, res);
});

export default ducksRouter;
