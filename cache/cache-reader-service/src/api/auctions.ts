import express from 'express';

import { apiEntityResolver, apiListResolver, apiResolver, isSort } from '../domain/api';
import { getAuction, getAuctions, getNftsAuctions } from '../services/auctions-services';
import getQueryParams from '../utils/getQueryParams';

const auctionsRouter = express.Router();

auctionsRouter.get('/auctions/:auctionId', async (req, res) => {
    const { auctionId } = req.params;

    return apiEntityResolver(async () => {
        const auction = await getAuction(auctionId);

        return { entity: auction };
    }, res);
});

auctionsRouter.get('/auctions/nfts/:assetId', async (req, res) => {
    const { assetId } = req.params;

    return apiEntityResolver(async () => {
        const { sort, status } = getQueryParams(req.query, {
            status: { type: 'string[]' },
            sort: { type: isSort },
        });
        const auction = await getNftsAuctions(assetId, { statuses: status }, sort);
        return { entity: auction };
    }, res);
});

auctionsRouter.get('/auctions', async (req, res) => {
    return apiListResolver(() => {
        const { status, auctionId, assetId, sort, size, page } = getQueryParams(req.query, {
            auctionId: { type: 'string[]' },
            assetId: { type: 'string[]' },
            status: { type: 'string[]' },
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
        });
        return getAuctions({ auctionIds: auctionId, assetIds: assetId, statuses: status }, { size, page }, sort);
    }, res);
});

export default auctionsRouter;
