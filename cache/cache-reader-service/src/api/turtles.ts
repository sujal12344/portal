import express from 'express';

import { apiEntityResolver, apiListResolver, isSort } from '../domain/api';
import {
    getOneTurtle,
    getOneTurtleLight,
    getTurtles,
    getTurtlesConnections,
    getTurtlesOnSale,
    getTurtlesProps,
} from '../services/turtles-services';
import getQueryParams from '../utils/getQueryParams';

const turtlesRouter = express.Router();

turtlesRouter.get('/turtles', async (req, res) => {
    return apiListResolver(() => {
        const { sort, lockedOn, size, page, canBreed, generation } = getQueryParams(req.query, {
            lockedOn: { type: 'string[]' },
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
            canBreed: { type: 'boolean' },
            generation: { type: 'string' },
        });
        return getTurtles({ lockedOn, canBreed, generation }, { size, page }, sort);
    }, res);
});

turtlesRouter.get('/turtles/on-sale', async (req, res) => {
    return apiListResolver(() => {
        const { sort, size, page } = getQueryParams(req.query, {
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
        });
        return getTurtlesOnSale({ page, size }, sort);
    }, res);
});

turtlesRouter.get('/turtles/:turtleId', async (req, res) => {
    const { turtleId } = req.params;
    return apiEntityResolver(async () => {
        const start = Date.now();

        const turtle = await getOneTurtle(turtleId);
        const end = Date.now();
        console.log(`Turtle Execution time normal: ${end - start} ms`);

        return { entity: turtle };
    }, res);
});

turtlesRouter.get('/turtles/light/:turtleId', async (req, res) => {
    const { turtleId } = req.params;
    return apiEntityResolver(async () => {
        const start = Date.now();

        const turtle = await getOneTurtleLight(turtleId);
        const end = Date.now();
        console.log(`Turtle Execution time light: ${end - start} ms`);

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
