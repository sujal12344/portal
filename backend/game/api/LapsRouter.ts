import express from 'express';
import GameModel from '../models/game';
import PlayerModel from '../models/player';
import { getAddress } from '../../../shared/domain/constants';
import { urlString } from '../../../shared/utils';
import helperService from '../../services/HelperService';
import featuresService from '../../services/FeaturesService';

const LapsRouter = express.Router();
const ACCBOOSTER_DAPP_ADDRESS = getAddress('ACCOUNT_BOOSTER_DAPP');

const lastOldRewardsLapStartedAt = new Date('2022-04-28T07:20:00.000+00:00').valueOf();
const SIX_HOURS = 6 * 60 * 60_000;

LapsRouter.get('/duckling/rewards/:address', async (req, res) => {
    const lastLaps = await GameModel.find(
        { startDate: { $lt: Date.now() as any } },
        { _id: true },
        { sort: { endDate: -1 } },
    ).lean();
    const aggregationData = await PlayerModel.aggregate([
        { $match: { address: req.params.address } },
        { $project: { stats: { $objectToArray: '$state' } } },
        { $unwind: { path: '$stats' } },
        { $match: { 'stats.k': { $in: lastLaps.map(({ _id }) => _id.toString()) } } },
        { $project: { reward: '$stats.v.earned', lapId: '$stats.k' } },
    ]);
    const rewardMap = aggregationData.reduce((acc, { reward, lapId }) => {
        // eslint-disable-next-line no-param-reassign
        if (!reward) reward = 0;

        // eslint-disable-next-line no-param-reassign
        acc[lapId] = Math.trunc(reward * 1e8);

        return acc;
    }, {} as any);
    const response = lastLaps.map(({ _id }) => rewardMap[_id] || 0);

    res.json(response);
});

LapsRouter.get('/v2/duckling/rewards/:address', async (req, res) => {
    const lastLaps = await GameModel.find(
        { startDate: { $lt: Date.now() as any } },
        { _id: true, startDate: true },
        { sort: { endDate: -1 } },
    ).lean();
    const lapsStartDateMap = new Map<string, string>(lastLaps.map(({ _id, startDate }) => [_id.toString(), startDate]));
    const address = req.params.address;
    const aggregationData = await PlayerModel.aggregate([
        { $match: { address } },
        { $project: { stats: { $objectToArray: '$state' } } },
        { $unwind: { path: '$stats' } },
        { $match: { 'stats.k': { $in: lastLaps.map(({ _id }) => _id.toString()) } } },
        { $project: { reward: '$stats.v.earned', lapId: '$stats.k', calculatedReward: '$stats.v.calculatedReward' } },
    ]);
    let sockStaked = false;
    const flag = await featuresService.isActive('SOCK_BONUS_ENABLED');
    if (flag) {
        helperService
            .fetchData(
                urlString(`addresses/data/${ACCBOOSTER_DAPP_ADDRESS}`, {
                    matches: 'ART-XSOCK_' + address + '_owner',
                }),
            )
            .then(() => (sockStaked = true));
        console.log('sockStaked', sockStaked);
    }
    const calculatedRewardsMap = {} as any;
    const rewardMap = aggregationData.reduce((acc, { reward, lapId, calculatedReward }) => {
        // eslint-disable-next-line no-param-reassign
        if (!reward) reward = 0;

        // eslint-disable-next-line no-param-reassign
        acc[lapId] = Math.trunc(reward * 1e8);
        calculatedRewardsMap[lapId] = calculatedReward;

        return acc;
    }, {} as any);

    const response = lastLaps.flatMap(({ _id }) => {
        const lapId = _id.toString();
        const lapStartDate = new Date(lapsStartDateMap.get(lapId)).valueOf();

        if (lapStartDate > lastOldRewardsLapStartedAt) {
            const pseudoLaps = new Array<any>();

            for (let i = 0; i < 4; i++) {
                pseudoLaps[i] = {
                    lapId,
                    startDate: new Date(lapStartDate + (4 - i) * SIX_HOURS),
                    rewards: calculatedRewardsMap[lapId] ? Math.trunc((calculatedRewardsMap[lapId] / 4) * 1e8) : 0,
                };

                if (sockStaked) {
                    pseudoLaps[i].rewards = Math.trunc(pseudoLaps[i].rewards * 2);
                }
                if (pseudoLaps[i].startDate < 1651669200000 || pseudoLaps[i].startDate > 1651755600000) continue; // remove
                pseudoLaps[i].rewards = Math.trunc(pseudoLaps[i].rewards * 4);
            }

            return pseudoLaps;
        }

        return {
            lapId,
            startDate: lapsStartDateMap.get(lapId),
            rewards: rewardMap[lapId] || 0,
        };
    });

    res.json(response);
});

LapsRouter.get('/v3/duckling/rewards/:address', async (req, res) => {
    const lastLaps = await GameModel.find(
        { startDate: { $lt: Date.now() as any } },
        { _id: true, startDate: true },
        { sort: { endDate: -1 } },
    ).lean();
    const lapsStartDateMap = new Map<string, string>(lastLaps.map(({ _id, startDate }) => [_id.toString(), startDate]));
    const address = req.params.address;
    const aggregationData = await PlayerModel.aggregate([
        { $match: { address } },
        { $project: { stats: { $objectToArray: '$state' } } },
        { $unwind: { path: '$stats' } },
        { $match: { 'stats.k': { $in: lastLaps.map(({ _id }) => _id.toString()) } } },
        { $project: { reward: '$stats.v.earned', lapId: '$stats.k', calculatedReward: '$stats.v.calculatedReward' } },
    ]);
    let sockStaked = false;
    const flag = await featuresService.isActive('SOCK_BONUS_ENABLED');
    if (flag) {
        helperService
            .fetchData(
                urlString(`addresses/data/${ACCBOOSTER_DAPP_ADDRESS}`, {
                    matches: 'ART-XSOCK_' + address + '_owner',
                }),
            )
            .then(() => (sockStaked = true));
        console.log('sockStaked', sockStaked);
    }
    const calculatedRewardsMap = {} as any;
    const rewardMap = aggregationData.reduce((acc, { reward, lapId, calculatedReward }) => {
        // eslint-disable-next-line no-param-reassign
        if (!reward) reward = 0;

        // eslint-disable-next-line no-param-reassign
        acc[lapId] = Math.trunc(reward * 1e8);
        calculatedRewardsMap[lapId] = calculatedReward;

        return acc;
    }, {} as any);

    const response = lastLaps.flatMap(({ _id }) => {
        const lapId = _id.toString();
        const lapStartDate = new Date(lapsStartDateMap.get(lapId)).valueOf();

        if (lapStartDate > lastOldRewardsLapStartedAt) {
            const lap = {
                lapId,
                startDate: lapsStartDateMap.get(lapId),
                rewards: Math.trunc(calculatedRewardsMap[lapId] * 1e8) || 0,
            };
            if (sockStaked) {
                lap.rewards = Math.trunc(lap.rewards * 2);
            }
            return lap;
        }

        return {
            lapId,
            startDate: lapsStartDateMap.get(lapId),
            rewards: rewardMap[lapId] || 0,
        };
    });

    res.json(response);
});

export default LapsRouter;
