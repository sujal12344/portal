import express from 'express';

import { logError } from '$shared/services/log';

import cacheService from '../../../services/CacheService';
import ducksService from '../../../services/DucksService';

const nftRoutes = express.Router();

nftRoutes.get('/nft/:id', async (req, res) => {
    const duckId = req.params.id;

    const [ducksProps, duckDetails] = await Promise.all([
        cacheService.fetchDucksProps({ assetId: duckId }).catch((e) => {
            logError(e, '[ERROR][GET DUCK PROPS]', duckId);
            return {};
        }),
        ducksService.getOneDuckDetails(duckId).catch(() => null),
    ]);

    if (duckDetails == null) {
        return res.sendStatus(404);
    }

    return res.json({
        ...duckDetails,
        huntPower: ducksProps[duckId]?.rarity ?? 0,
    });
});

export default nftRoutes;
