import express from 'express';
import bodyParser from 'body-parser';

import { log } from '$shared/services/log';

import { API_URL } from '../constants';
import { updateDucksWithFarmingPower } from '../cron/farming-power-oracle';
import votingPowerService from '../services/VotingPowerService';

const jobsRouter = express.Router();

jobsRouter.use('/jobs/update-farming-power', async (req, res) => {
    try {
        res.status(200).send('Update ducks farming power is in progress');
        await updateDucksWithFarmingPower();
        log('(FPO) Farming power updated successfully');
    } catch (e) {
        log('(FPO) [ERROR] Farming power update failed with error:', e);
        res.status(500).json([]);
    }
});

jobsRouter.get('/jobs/update-voting-power', async (req, res) => {
    return res.set('Content-Type', 'text/html; charset=utf-8').send(`
        <form method="post" action="${API_URL}/v1/jobs/update-voting-power">
            <input name="seed" placeholder="Seed" />
            <button>Run</button>
        </form>
    `);
});

jobsRouter.post('/jobs/update-voting-power', bodyParser.urlencoded({ extended: true }), async (req, res) => {
    const { seed } = req.body;

    const { failure, success, errors } = await votingPowerService.updateVotingPowers(seed);

    if (failure.length > 0) {
        return res.status(500).json({ failure, errors, success });
    }

    return res.status(200).json({ success });
});

export default jobsRouter;
