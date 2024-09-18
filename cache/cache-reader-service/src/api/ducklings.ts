import express from 'express';

import { apiEntityResolver, apiListResolver } from '../domain/api';
import { getDuckling, getDucklingsProps, getFaultyDucklings } from '../services/ducklings-services';
import getQueryParams from '../utils/getQueryParams';

const ducklingsRouter = express.Router();

ducklingsRouter.get('/ducklings/:ducklingId', async (req, res) => {
    const { ducklingId } = req.params; // Current accepts TxId too.

    return apiEntityResolver(async () => {
        const duckling = await getDuckling(ducklingId);

        return { entity: duckling };
    }, res);
});

ducklingsRouter.get('/ducklings-props', async (req, res) => {
    return apiListResolver(async () => {
        const { assetId: assetIds } = getQueryParams(req.query, { assetId: { type: 'string[]' } });

        const props = await getDucklingsProps(assetIds);

        return {
            data: props,
            pagination: { page: 1, pageSize: props.length, totalSize: props.length },
        };
    }, res);
});

ducklingsRouter.get('/ducklings-faulty', async (req, res) => {
    return apiListResolver(async () => {
        const ducklings = await getFaultyDucklings();

        return {
            data: ducklings,
            pagination: { page: 1, pageSize: ducklings.length, totalSize: ducklings.length },
        };
    }, res);
});

export default ducklingsRouter;
