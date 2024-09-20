import express from 'express';

import { apiEntityResolver, apiListResolver, isSort } from '../domain/api';

import getQueryParams from '../utils/getQueryParams';
import {
    getAllMutants,
    getMutants,
    getMutantsConnections,
    getMutantsOnSale,
    getMutantsProps,
    getOneMutant,
} from '../services/mutants-service';

const mutantsRouter = express.Router();

mutantsRouter.get('/mutants', async (req, res) => {
    return apiListResolver(() => {
        const { sort, lockedOn, size, page } = getQueryParams(req.query, {
            lockedOn: { type: 'string[]' },
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
        });

        return getMutants({ lockedOn }, { size, page }, sort);
    }, res);
});

mutantsRouter.get('/mutants/on-sale', async (req, res) => {
    return apiListResolver(() => {
        const { sort, size, page } = getQueryParams(req.query, {
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
        });
        const filters = {};
        return getMutantsOnSale(filters, { page, size }, sort);
    }, res);
});

mutantsRouter.get('/mutants/:mutantId', async (req, res) => {
    const { mutantId } = req.params;
    return apiEntityResolver(async () => {
        const mutant = await getOneMutant(mutantId);

        return { entity: mutant };
    }, res);
});

mutantsRouter.get('/mutants-props', async (req, res) => {
    return apiListResolver(async () => {
        const { assetId, lockedOn } = getQueryParams(req.query, {
            assetId: { type: 'string[]' },
            lockedOn: { type: 'string' },
        });

        const props = await getMutantsProps({ assetIds: assetId, lockedOn });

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

mutantsRouter.get('/mutants-connections', async (req, res) => {
    return apiListResolver(async () => {
        const { assetId, lockedOn } = getQueryParams(req.query, {
            assetId: { type: 'string[]' },
            lockedOn: { type: 'string' },
        });

        const connections = await getMutantsConnections({ assetIds: assetId, lockedOn });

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

mutantsRouter.get('/all-mutants', async (req, res) => {
    return apiListResolver(async () => {
        const mutantList = await getAllMutants();

        return {
            data: mutantList,
            pagination: {
                page: 1,
                pageSize: mutantList.length,
                totalSize: mutantList.length,
            },
        };
    }, res);
});

export default mutantsRouter;
