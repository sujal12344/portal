import express from 'express';

import { apiEntityResolver, apiListResolver, isSort } from '../domain/api';
import {
    getFelines,
    getFelinesConnections,
    getFelinesOnSale,
    getFelinesProps,
    getOneFeline,
} from '../services/felines-services';
import getQueryParams from '../utils/getQueryParams';

const felinesRouter = express.Router();

felinesRouter.get('/felines', async (req, res) => {
    return apiListResolver(() => {
        const { sort, lockedOn, size, page, canBreed, generation } = getQueryParams(req.query, {
            lockedOn: { type: 'string[]' },
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
            canBreed: { type: 'boolean' },
            generation: { type: 'string' },
        });

        return getFelines({ lockedOn, canBreed, generation }, { size, page }, sort);
    }, res);
});

felinesRouter.get('/felines/on-sale', async (req, res) => {
    return apiListResolver(() => {
        const { sort, size, page } = getQueryParams(req.query, {
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
        });
        return getFelinesOnSale({ page, size }, sort);
    }, res);
});

felinesRouter.get('/felines/:felineId', async (req, res) => {
    const { felineId } = req.params;
    return apiEntityResolver(async () => {
        const feline = await getOneFeline(felineId);

        return { entity: feline };
    }, res);
});

felinesRouter.get('/felines-props', async (req, res) => {
    return apiListResolver(async () => {
        const { assetId, lockedOn } = getQueryParams(req.query, {
            assetId: { type: 'string[]' },
            lockedOn: { type: 'string' },
        });

        const props = await getFelinesProps({ assetIds: assetId, lockedOn });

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

felinesRouter.get('/felines-connections', async (req, res) => {
    return apiListResolver(async () => {
        const { assetId, lockedOn } = getQueryParams(req.query, {
            assetId: { type: 'string[]' },
            lockedOn: { type: 'string' },
        });

        const connections = await getFelinesConnections({ assetIds: assetId, lockedOn });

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

export default felinesRouter;
