import express from 'express';

import { apiEntityResolver, apiListResolver, isSort } from '../domain/api';
import {
    getTurtles,
    getTurtlesConnections,
    getTurtlesOnSale,
    getTurtlesProps,
    getOneTurtle,
} from '../services/turtles-services';
import getQueryParams from '../utils/getQueryParams';

const turtlesRouter = express.Router();

turtlesRouter.get('/turtles', async (req, res) => {
    return apiListResolver(() => {
        const { sort, lockedOn, size, page } = getQueryParams(req.query, {
            lockedOn: { type: 'string[]' },
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
        });

        return getTurtles({ lockedOn }, { size, page }, sort);
    }, res);
});

turtlesRouter.get('/turtles/on-sale', async (req, res) => {
    return apiListResolver(() => {
        const { sort, size, page } = getQueryParams(req.query, {
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
        });
        const filters = {};
        return getTurtlesOnSale(filters, { page, size }, sort);
    }, res);
});

turtlesRouter.get('/turtles/:turtleId', async (req, res) => {
    const { turtleId } = req.params;
    return apiEntityResolver(async () => {
        const turtle = await getOneTurtle(turtleId);

        return { entity: turtle };
    }, res);
});

turtlesRouter.get('/turtles-props', async (req, res) => {
    return apiListResolver(async () => {
        const { assetId, lockedOn } = getQueryParams(req.query, {
            assetId: { type: 'string[]' },
            lockedOn: { type: 'string' },
        });

        const props = await getTurtlesProps({ assetIds: assetId, lockedOn });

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

turtlesRouter.get('/turtles-connections', async (req, res) => {
    return apiListResolver(async () => {
        const { assetId, lockedOn } = getQueryParams(req.query, {
            assetId: { type: 'string[]' },
            lockedOn: { type: 'string' },
        });

        const connections = await getTurtlesConnections({ assetIds: assetId, lockedOn });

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

export default turtlesRouter;
