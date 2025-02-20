import express from 'express';

import collectiveFarmsServices from '../services/collective-farms-services';

const collectionFarmsRouter = express.Router();

collectionFarmsRouter.get('/api/v1/collective-farms/rewards/:address/payments', async (req, res) => {
    try {
        const response = await collectiveFarmsServices.getRewardsForUser(req.params.address);
        res.json(response);
    } catch (e) {
        res.status(404).json({ error: e });
    }
});

collectionFarmsRouter.get('/api/v1/collective-farms/rewards/:address', async (req, res) => {
    try {
        const response = await collectiveFarmsServices.getTotalRewardsForUser(req.params.address);
        res.json(response);
    } catch (e) {
        res.status(404).json({ error: e });
    }
});

collectionFarmsRouter.get('/api/v1/collective-farms', async (req, res) => {
    try {
        const response = await collectiveFarmsServices.getCollectiveFarms();
        res.json(response);
    } catch (e) {
        res.status(404).json({ error: e });
    }
});

export default collectionFarmsRouter;
