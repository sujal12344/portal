import express from 'express';

import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { log, logError } from '$shared/services/log';

import collectRewards from '../../cron/collect-rewards';
import { collectFarmingReward } from '../../cron/collective-farms-oracle';
import cacheService from '../../services/CacheService';

const CollectiveFarmsRoutes = express.Router();

CollectiveFarmsRoutes.get('/collective-farms', async (req, res) => {
    try {
        const collectiveFarms = await cacheService.fetchCollectiveFarms();

        res.json(collectiveFarms);
    } catch (e) {
        logError(e, '[ERROR][GET COLLECTIVE FARMS]');
        httpClientErrorHandler(e, res);
    }
});

CollectiveFarmsRoutes.get('/collective-farms/distribute-reward', async (req, res) => {
    try {
        log('(CFRD) Fetching rewards');
        res.status(200).send('Collective farms rewards distribution is in progress');
        const processedAddresses = await collectFarmingReward();
        if (processedAddresses.error.length > 0) {
            log('(CFRD) Rewards distributed with errors', processedAddresses);
        } else {
            log('(CFRD) Rewards distributed successfully', processedAddresses);
        }
    } catch (e) {
        log('(CFRD) Rewards distribution error', e.message.toString(), e);
    }
});

CollectiveFarmsRoutes.get('/collective-farms/update-rewards', async (req, res) => {
    const data = await collectRewards();
    res.json(data);
});

CollectiveFarmsRoutes.get('/collective-farms/rewards/:address/payments', async (req, res) => {
    const { address } = req.params;

    try {
        const rewardPayments = await cacheService.fetchCollectiveFarmRewardPayments(address);

        res.json(rewardPayments);
    } catch (e) {
        logError(e, '[ERROR][GET COLLECTIVE FARM REWARD PAYMENTS]');
        httpClientErrorHandler(e, res);
    }
});

CollectiveFarmsRoutes.get('/collective-farms/rewards/:address', async (req, res) => {
    const { address } = req.params;

    try {
        const rewardPayments = await cacheService.fetchCollectiveFarmRewards(address);

        res.json(rewardPayments);
    } catch (e) {
        logError(e, '[ERROR][GET COLLECTIVE FARM REWARDS]');
        httpClientErrorHandler(e, res);
    }
});

CollectiveFarmsRoutes.get('/collective-farms/stats', async (req, res) => {
    try {
        const farmStats = await cacheService.fetchFarmStats();
        res.json(farmStats);
    } catch (e) {
        logError(e, '[ERROR][GET COLLECTIVE FARM STATS]');
        httpClientErrorHandler(e, res);
    }
});

export default CollectiveFarmsRoutes;
