import express from 'express';
import mutantsService from '../../../services/MutantsService';
import cacheService from '../../../services/CacheService';

const nftRoutes = express.Router();

nftRoutes.get('/nft/:id', async (req, res) => {
    const mutantId = req.params.id;

    const [mutantsDetails] = await Promise.all([mutantsService.getOneMutantDetails(mutantId).catch(() => null)]);

    if (mutantsDetails == null) {
        return res.sendStatus(404);
    }

    return res.json({
        mutantsDetails,
    });
});

nftRoutes.get('/nft-mutants', async (req, res) => {
    const [mutantsDetails] = await Promise.all([cacheService.fetchAllMutants()]);

    if (mutantsDetails == null) {
        return res.sendStatus(404);
    }
    return res.json(mutantsDetails);
});
export default nftRoutes;
