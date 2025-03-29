import express from 'express';

import { apiEntityResolver, apiListResolver, isSort } from '../domain/api';
import {
    getEagles,
    getEaglesConnections,
    getEaglesOnSale,
    getEaglesProps,
    getOneEagle,
} from '../services/eagles-services';
import getQueryParams from '../utils/getQueryParams';

const eaglesRouter = express.Router();

eaglesRouter.get('/eagles', async (req, res) => {
    return apiListResolver(() => {
        const { sort, lockedOn, size, page, canBreed, generation } = getQueryParams(req.query, {
            lockedOn: { type: 'string[]' },
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
            canBreed: { type: 'boolean' },
            generation: { type: 'string' },
        });

        return getEagles({ lockedOn, canBreed, generation }, { size, page }, sort);
    }, res);
});

eaglesRouter.get('/eagles/on-sale', async (req, res) => {
    return apiListResolver(() => {
        const { sort, size, page } = getQueryParams(req.query, {
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
        });
        return getEaglesOnSale({ page, size }, sort);
    }, res);
});

eaglesRouter.get('/eagles/:eagleId', async (req, res) => {
    const { eagleId } = req.params;
    return apiEntityResolver(async () => {
        const eagle = await getOneEagle(eagleId);

        return { entity: eagle };
    }, res);
});

eaglesRouter.get('/eagles-props', async (req, res) => {
    return apiListResolver(async () => {
        const { assetId, lockedOn } = getQueryParams(req.query, {
            assetId: { type: 'string[]' },
            lockedOn: { type: 'string' },
        });

        const props = await getEaglesProps({ assetIds: assetId, lockedOn });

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

eaglesRouter.get('/eagles-connections', async (req, res) => {
    return apiListResolver(async () => {
        const { assetId, lockedOn } = getQueryParams(req.query, {
            assetId: { type: 'string[]' },
            lockedOn: { type: 'string' },
        });

        const connections = await getEaglesConnections({ assetIds: assetId, lockedOn });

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

export default eaglesRouter;
