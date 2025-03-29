import express from 'express';

import { apiEntityResolver, apiListResolver, isSort } from '../domain/api';
import {
    getCanines,
    getCaninesConnections,
    getCaninesOnSale,
    getCaninesProps,
    getOneCanine,
} from '../services/canines-services';
import getQueryParams from '../utils/getQueryParams';

const caninesRouter = express.Router();

caninesRouter.get('/canines', async (req, res) => {
    return apiListResolver(() => {
        const { sort, lockedOn, size, page, canBreed, generation } = getQueryParams(req.query, {
            lockedOn: { type: 'string[]' },
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
            canBreed: { type: 'boolean' },
            generation: { type: 'string' },
        });

        return getCanines({ lockedOn, canBreed, generation }, { size, page }, sort);
    }, res);
});

caninesRouter.get('/canines/on-sale', async (req, res) => {
    return apiListResolver(() => {
        const { sort, size, page } = getQueryParams(req.query, {
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
        });
        return getCaninesOnSale({ page, size }, sort);
    }, res);
});

caninesRouter.get('/canines/:canineId', async (req, res) => {
    const { canineId } = req.params;
    return apiEntityResolver(async () => {
        const canine = await getOneCanine(canineId);

        return { entity: canine };
    }, res);
});

caninesRouter.get('/canines-props', async (req, res) => {
    return apiListResolver(async () => {
        const { assetId, lockedOn } = getQueryParams(req.query, {
            assetId: { type: 'string[]' },
            lockedOn: { type: 'string' },
        });

        const props = await getCaninesProps({ assetIds: assetId, lockedOn });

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

caninesRouter.get('/canines-connections', async (req, res) => {
    return apiListResolver(async () => {
        const { assetId, lockedOn } = getQueryParams(req.query, {
            assetId: { type: 'string[]' },
            lockedOn: { type: 'string' },
        });

        const connections = await getCaninesConnections({ assetIds: assetId, lockedOn });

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

export default caninesRouter;
