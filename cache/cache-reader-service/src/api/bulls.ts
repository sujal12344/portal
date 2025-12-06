import express from 'express';

import { apiEntityResolver, apiListResolver, isSort } from '../domain/api';
import { getBulls, getBullsConnections, getBullsOnSale, getBullsProps, getOneBull } from '../services/bulls-services';
import getQueryParams from '../utils/getQueryParams';

const bullsRouter = express.Router();

bullsRouter.get('/bulls', async (req, res) => {
    return apiListResolver(() => {
        const { sort, lockedOn, size, page, canBreed, generation } = getQueryParams(req.query, {
            lockedOn: { type: 'string[]' },
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
            canBreed: { type: 'boolean' },
            generation: { type: 'string' },
        });

        return getBulls({ lockedOn, canBreed, generation }, { size, page }, sort);
    }, res);
});

bullsRouter.get('/bulls/on-sale', async (req, res) => {
    return apiListResolver(() => {
        const { sort, size, page } = getQueryParams(req.query, {
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
        });
        return getBullsOnSale({ page, size }, sort);
    }, res);
});

bullsRouter.get('/bulls/:bullId', async (req, res) => {
    const { bullId } = req.params;
    return apiEntityResolver(async () => {
        const bull = await getOneBull(bullId);

        return { entity: bull };
    }, res);
});

bullsRouter.get('/bulls-props', async (req, res) => {
    return apiListResolver(async () => {
        const { assetId, lockedOn } = getQueryParams(req.query, {
            assetId: { type: 'string[]' },
            lockedOn: { type: 'string' },
        });

        const props = await getBullsProps({ assetIds: assetId, lockedOn });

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

bullsRouter.get('/bulls-connections', async (req, res) => {
    return apiListResolver(async () => {
        const { assetId, lockedOn } = getQueryParams(req.query, {
            assetId: { type: 'string[]' },
            lockedOn: { type: 'string' },
        });

        const connections = await getBullsConnections({ assetIds: assetId, lockedOn });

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

export default bullsRouter;
