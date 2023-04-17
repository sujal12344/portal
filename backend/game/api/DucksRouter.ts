import express from 'express';

import type { IDuckType, IDucksStatsItem } from '$shared/types';

import authGuard from '../../middlewares/authGuard';
import DuckModel from '../models/duck';
import GameModel from '../models/game';
import PlayerModel from '../models/player';
import PlayerFighterLimiter from '../meta/PlayerFighterLimiter';
import { WarsResponseMessage } from '$shared/enums/wars';
import { getCacheData } from '../../../backend/cache';
import { basicLog } from '$shared/services/log/logging';
import { calculateSuspensionTime } from '$shared/services/wars/utils/suspension';

const DucksRouter = express.Router();

const lastOldRewardsLapStartedAt = new Date('2022-04-28T07:20:00.000+00:00').valueOf();
// const CHANGE_FARM_LOCK_TTL = 24 + 60 * 60e3;

DucksRouter.get('/my', authGuard, async (req, res) => {
    const address = res.locals.address;

    const playerDucks = await DuckModel.find({ owner: address, isActive: true }).lean();

    res.json(playerDucks);
});

/**
 * Список уток по адресу пользователя
 * axios.get(`${this.API_PREFIX}/ducks/my/:address`)
 * @return Array<IDuckType>
 */
DucksRouter.get('/my/:address', async (req, res) => {
    const playerDucks = await DuckModel.find({ owner: req.params.address, isActive: true }).lean();

    res.json(playerDucks);
});

/**
 * Утка по _id без статы
 * axios.get(`${this.API_PREFIX}/ducks/details/:_id`)
 * @return IDuckType
 */
DucksRouter.get('/details/:duckId', async (req, res) => {
    const duck = (await DuckModel.findOne({ assetId: req.params.duckId }, { stats: false }).lean()) as any;

    res.json(duck);
});

/**
 * Утка по _id со статой
 * axios.get(`${this.API_PREFIX}/ducks/stats/:_id`)
 * @return IDuckType
 */
DucksRouter.get('/stats/:duckId', async (req, res) => {
    const duck = await DuckModel.findOne({ assetId: req.params.duckId }, { stats: true }).lean();

    res.json(duck);
});

/**
 * Смена фермы
 * axios.put(`${this.API_PREFIX}/ducks/selectedFarm/:duckId/:farmContract`)
 * Если в падлу можно убрать авторизацию, (authGuard) но не стоит, а так перед нажатием на кнопку сменить ферму, проверяй AuthDataSignService.isAuthDataSigned(), если нет, то await AuthDataSignService.sign(auth.type, auth.publicKey)
 */
DucksRouter.put('/selectedFarm/:duckId/:farmContract', authGuard, async (req, res) => {
    const address = res.locals.address;

    const duckExists = await DuckModel.countDocuments({ assetId: req.params.duckId });

    if (duckExists === 0) {
        await DuckModel.create({
            assetId: req.params.duckId,
            owner: address,
            selectFarmContract: req.params.farmContract,
            changeFarmAt: Date.now(),
        });
        return;
    }

    await DuckModel.updateOne(
        {
            assetId: req.params.duckId,
            owner: address,
            changeFarmAt: { $lte: Date.now() },
        },
        {
            selectFarmContract: req.params.farmContract,
            changeFarmAt: Date.now(), // Add delay if needed
        },
    );

    res.json(null);
});

DucksRouter.get('/fighter', authGuard, async (req, res) => {
    try {
        const address = res.locals.address;
        const rpm = await PlayerFighterLimiter.getIncrementRPM(address, 'FIGHTER_GET');

        if (rpm > PlayerFighterLimiter.MAX_ALLOWED) return res.status(429).end();

        const game = await GameModel.findOne({ isActive: true }, { _id: true }).lean();
        const player = await PlayerModel.findOne({ address }, { [`state.${game._id}.selectedFarm`]: true }).lean();
        const availableDucks = await DuckModel.find(
            {
                isActive: true,
                $or: [
                    { owner: { $in: [address, player.state[game._id].selectedFarm] } },
                    { farmContract: player.state[game._id].selectedFarm },
                ],
            },
            { stats: false },
        ).lean();
        res.json(availableDucks);
    } catch (e) {
        res.status(400);
        res.send(null);
    }
});

DucksRouter.put('/fighter/:duckId', authGuard, express.json(), async (req, res) => {
    try {
        // await verifyCaptcha(req.body.verification)
    } catch (e) {
        res.status(402);
        res.json({ error: 'no captcha challenge' });
        return;
    }

    const address = res.locals.address;

    const rpm = await PlayerFighterLimiter.getIncrementRPM(address, 'FIGHTER_CHOOSE');

    if (rpm > PlayerFighterLimiter.MAX_ALLOWED) return res.status(429).end();

    const rentedDuck = await DuckModel.GetRentedDuck(address);

    if (!rentedDuck) {
        const lockDuckResponse = await DuckModel.LockDuck(req.params.duckId, address);

        if (lockDuckResponse === WarsResponseMessage.DuckFoundAndUpdated) {
            res.status(204);
            res.json(null);
        } else if (lockDuckResponse === WarsResponseMessage.DuckNotFound) {
            res.status(422);
            res.json({ error: WarsResponseMessage.AlreadyTaken });
        } else {
            res.status(422);
            res.json({ error: WarsResponseMessage.UndefinedIssue });
        }
    } else {
        res.status(422);
        res.json({ error: WarsResponseMessage.AnotherRented });
    }
});

DucksRouter.get('/rented/:address', authGuard, async (req, res) => {
    try {
        const duck = await DuckModel.findOne({ rentedBy: { $elemMatch: { address: req.params.address } } });
        res.status(200);
        res.json(duck);
    } catch (e) {
        console.error(e);
        res.status(500);
        res.send(null);
    }
});

DucksRouter.get('/unlock/:duckId', authGuard, async (req, res) => {
    try {
        const playerAddress = (await DuckModel.findOne({ assetId: req.params.duckId })).rentedBy[0].address;
        await DuckModel.UnlockDuck(req.params.duckId, playerAddress);
        res.status(204);
        res.json(null);
    } catch (e) {
        console.error(e);
        res.status(500);
        res.send(null);
    }
});

DucksRouter.get('/stats', authGuard, async (req, res) => {
    try {
        const address = res.locals.address;
        const activeGame = await GameModel.findOne({ isActive: true }, { _id: true, startDate: true }).lean();
        const ducks: IDuckType[] = (await DuckModel.find(
            { owner: address, isActive: true },
            { assetId: true, name: true, lvl: true, [`stats.${activeGame._id}`]: true },
        ).lean()) as any;
        const ducksStats: IDucksStatsItem[] = ducks.map((duck) => {
            const stats: any = duck.stats ? duck.stats[activeGame._id] : {};
            const statsItem = {
                ...stats,
                _id: duck['_id'],
                name: duck.name,
                assetId: duck.assetId,
                lvl: duck.lvl,
            };

            if (new Date(activeGame.startDate).valueOf() > lastOldRewardsLapStartedAt) {
                statsItem.earned = statsItem.calculatedReward || 0;
            }

            return statsItem;
        });

        res.json(ducksStats || []);
    } catch (e) {
        console.error(e);
        res.status(500);
        res.send(null);
    }
});

DucksRouter.get('/stats/overall', authGuard, async (req, res) => {
    const address = res.locals.address;
    try {
        const ducksStats = await getOverallDucksStats(address);
        res.json(ducksStats);
    } catch (e) {
        res.status(500);
        res.json(null);
    }
});

DucksRouter.get('/suspended/:address', authGuard, async (req, res) => {
    try {
        const suspended = await getCacheData(`SUSPENDED_${req.params.address}`);
        if (suspended) {
            basicLog(`SUSPENDED: ${req.params.address} FOR ${calculateSuspensionTime(suspended)} MINUTES`);
            res.status(200);
            res.json(suspended);
        } else {
            res.status(204);
            res.send(null);
        }
    } catch (e) {
        console.error(e);
        res.status(500);
        res.send(null);
    }
});

export default DucksRouter;

async function getOverallDucksStats(address: string): Promise<IDucksStatsItem[]> {
    const lapsWithStartDate = await GameModel.find({}, { _id: true, startDate: true }).lean();
    const lapsDates = new Map<string, number>(
        lapsWithStartDate.map(({ _id, startDate }) => [_id, new Date(startDate).valueOf()]),
    );
    const duckStatsRaw: any[] = (await DuckModel.aggregate<IDucksStatsItem>([
        { $match: { owner: address } },
        {
            $project: {
                name: true,
                assetId: true,
                lvl: true,
                gameStats: { $objectToArray: '$stats' },
            },
        },
        { $unwind: { path: '$gameStats' } },
        {
            $group: {
                _id: { _id: '$_id', name: '$name', assetId: '$assetId', lvl: '$lvl' },
                lapId: '$gameStats.k',
                games: { $sum: '$gameStats.v.games' },
                wins: { $sum: '$gameStats.v.wins' },
                loses: { $sum: '$gameStats.v.loses' },
                draw: { $sum: '$gameStats.v.draw' },
                earned: { $sum: '$gameStats.v.earned' },
                calculatedReward: { $sum: '$gameStats.v.calculatedReward' },
            } as any,
        },
    ])) as any;

    const response = duckStatsRaw.map((duckStatsItem) => Object.assign(duckStatsItem, duckStatsItem._id));
    response.forEach((duckStatsItem) => {
        if (lapsDates.get(duckStatsItem.lapId) > lastOldRewardsLapStartedAt) {
            // eslint-disable-next-line no-param-reassign
            duckStatsItem.earned = duckStatsItem.calculatedReward || 0;
        }
    });

    return response;
}
