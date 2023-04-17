import '../../setEnv';
import express from 'express';
import PlayerModel from '../models/player';
import checkGameAvailableForAddress from '../betaTesters';
import GameModel from '../models/game';
import Matchmaking from '../Matchmaking';
import MetaServerService from '../meta/MetaServerService';
import PlayersOnline from '../meta/PlayersOnline';
import FarmsRouter from './FarmsRouter';
import FarmModel from '../../models/mongo/farm';
import authGuard, { optionalAuthGuard } from '../../middlewares/authGuard';
import OnlineRouter from './OnlineRouter';
import DucksRouter from './DucksRouter';
import PlayerRouter from './PlayerRouter';
import LapsRouter from './LapsRouter';

const ApiRouter = express.Router();

const getActivePlayersCount = (gid: string): Promise<number> =>
    PlayerModel.aggregate([
        {
            $match: {
                [`state.${gid}`]: { $exists: true },
            },
        },
        {
            $project: {
                stats: `$state.${gid}`,
            },
        },
        {
            $match: {
                'stats.wins': { $gt: 0 },
            },
        },
        {
            $group: {
                _id: null,
                count: {
                    $sum: 1,
                },
            },
        },
    ]).then(([data]) => data?.count);

const getPlayerPosition = (gid: string, wins: number): Promise<number> =>
    PlayerModel.aggregate([
        {
            $match: {
                [`state.${gid}`]: { $exists: true },
            },
        },
        {
            $project: {
                stats: `$state.${gid}`,
            },
        },
        {
            $group: {
                _id: null,
                count: {
                    $sum: {
                        $cond: {
                            if: {
                                $gt: ['$stats.wins', wins],
                            },
                            then: 1,
                            else: 0,
                        },
                    },
                },
            },
        },
    ]).then(([data]) => (data?.count || 0) + 1);

const getLeaderboard = (gid: string): Promise<any[]> =>
    PlayerModel.aggregate([
        {
            $match: { [`$state.${gid}`]: { $exists: true } },
        },
        {
            $project: {
                _id: false,
                address: true,
                points: `$state.${gid}.wins`,
            },
        },
        {
            $sort: {
                points: -1,
            },
        },
        { $limit: 10 },
    ]).exec();

ApiRouter.get('/', optionalAuthGuard, async (req, res) => {
    const address: string = res.locals.address;
    const [isGameAvailable, isMatchmakingAvailable, online] = await Promise.all([
        checkGameAvailableForAddress(address),
        Matchmaking.checkIsAvailable(),
        PlayersOnline.count(),
    ]);
    if (!isGameAvailable) {
        res.status(402);
        res.json({ error: 'fight.whitelist' });
        return;
    }
    if (!isMatchmakingAvailable) {
        res.status(422);
        res.json({ error: 'fight.matchmaking_not_available' });
        return;
    }
    const game = await GameModel.findOne({ slug: 'clash_of_ducks', isActive: true }).exec();
    if (!game) {
        res.status(404);
        res.json({ error: 'fight.new_round_coming' });
        return;
    }
    const player = (await PlayerModel.findOne({ address }, { [`state.${game.id}`]: true })
        .lean()
        .exec()) as any;
    const state = player?.state ? player.state[game.id] : null;
    const [playerPosition, playersCount, farm] = await Promise.all([
        getPlayerPosition(game.id, state?.wins || 0),
        getActivePlayersCount(game.id),
        !state?.selectedFarm ? null : FarmModel.findOne({ contract: state.selectedFarm }, {}),
    ]);

    const roundFactorIdx = Math.round(Date.now() / (30 * 60e3));
    const gameWinsFactor = game.winsFactors[roundFactorIdx] || 0;

    res.json({
        _id: game._id,
        slug: game.slug,
        farm,
        text: game.text,
        caption: game.caption,
        endDate: new Date(game.endDate).getTime(),
        farmsStats: game.farmsStats,
        gameStats: {
            playersCount: playersCount || 0,
        },
        playersStats: {
            position: playerPosition || 0,
            wins: state?.wins || 0,
            loses: state?.loses || 0,
            draws: state?.draw || 0,
            earned: state?.earned || 0,
            winsFactor: state?.winsFactor || 0,
        },
        online,
        server: MetaServerService.getServerByUserAddress(),
        base: game.base,
        coefficient: game.coefficient,
        subSum: game.subSum,
        budget: game.budget / 12,
        wins: game.wins,
        winsFactor: gameWinsFactor,
        poolWinsFactor: calculateTotalWinsFactor(game.winsFactors),
    });
});

ApiRouter.get('/leaderboard/:gid', authGuard, async (req, res) => {
    const { gid } = req.params;
    const address: string = res.locals.address;

    const [leaderboard, player] = await Promise.all([
        getLeaderboard(gid),
        PlayerModel.findOne({ address }).lean() as any,
    ]);
    const state = player?.state ? player.state[gid] : null;

    const playerIdx = leaderboard.findIndex((item) => item.address === address);

    // eslint-disable-next-line no-param-reassign
    leaderboard.forEach((item, idx) => (item.position = idx + 1));

    if (playerIdx === -1) {
        const position = await getPlayerPosition(gid, state?.wins || 0);
        leaderboard.push({ position, address, points: state?.wins || 0 });
    }

    res.json(leaderboard);
});

ApiRouter.use('/online', OnlineRouter);
ApiRouter.use('/farms', authGuard, FarmsRouter);
ApiRouter.use('/player', authGuard, PlayerRouter);
ApiRouter.use('/laps', LapsRouter);
ApiRouter.use('/ducks', DucksRouter);

export default ApiRouter;

function calculateTotalWinsFactor(winsFactors: { [key: string]: number }): number {
    let poolWinsFactor = 0;

    for (const key in winsFactors) {
        if (!winsFactors.hasOwnProperty(key)) continue;
        poolWinsFactor += winsFactors[key];
    }

    return poolWinsFactor;
}
