import express from 'express';
import GameModel from '../../game/models/game';
import PlayerModel from '../../game/models/player';

const LapsDataRoutes = express.Router();

LapsDataRoutes.get('/:farmContract/ducks', async (req, res) => {
    const farmContract = (req.params.farmContract as any).trim();
    const data = await GameModel.aggregate([
        { $match: { farmsStats: { $exists: true } } },
        {
            $project: {
                startDate: true,
                endDate: true,
                farmsStats: {
                    $objectToArray: '$farmsStats',
                },
            },
        },
        { $unwind: { path: '$farmsStats' } },
        { $match: { 'farmsStats.k': farmContract } },
        {
            $group: {
                _id: {
                    gameId: '$_id',
                    startDate: '$startDate',
                    endDate: '$endDate',
                    farm: '$farmsStats.k',
                },
                ducksCount: {
                    $sum: '$farmsStats.v.ducksCount',
                },
            },
        },
        { $sort: { '_id.endDate': -1, 'ducksCount': -1 } },
    ]);

    res.json(data);
});

LapsDataRoutes.get('/laps', async (req, res) => {
    const items = await GameModel.find(
        { startDate: { $lte: Date.now() as any } },
        {
            startDate: true,
            endDate: true,
            wins: true,
            base: true,
            coefficient: true,
            subSum: true,
            budget: true,
        },
        { sort: { startDate: -1 } },
    ).lean();

    res.json(items);
});

LapsDataRoutes.get('/laps/:lapId', async (req, res) => {
    const gameDoc = await GameModel.findOne(
        { _id: req.params.lapId },
        {
            startDate: true,
            endDate: true,
            wins: true,
            base: true,
            coefficient: true,
            subSum: true,
            budget: true,
            farmsStats: true,
        },
    ).lean();

    res.json(gameDoc);
});

LapsDataRoutes.get('/laps/:lapId/players/:farmContract?', async (req, res) => {
    const findOptions = {
        [`state.${req.params.lapId}`]: { $exists: true },
        $or: [
            { [`state.${req.params.lapId}.earned`]: { $gt: 0 } },
            { [`state.${req.params.lapId}.calculatedReward`]: { $gt: 0 } },
            { [`state.${req.params.lapId}.draw`]: { $gt: 0 } },
            { [`state.${req.params.lapId}.wins`]: { $gt: 0 } },
            { [`state.${req.params.lapId}.loses`]: { $gt: 0 } },
        ],
    } as any;
    if (req.params.farmContract) {
        findOptions[`state.${req.params.lapId}.selectedFarm`] = req.params.farmContract;
    }
    const players = await PlayerModel.find(
        findOptions,
        { address: true, [`state.${req.params.lapId}`]: true },
        {
            sort: {
                [`state.${req.params.lapId}.earned`]: -1,
                [`state.${req.params.lapId}.wins`]: -1,
            },
        },
    ).lean();
    const items = players.map(({ address, state }) => {
        const stats = state[req.params.lapId];

        return {
            address,
            farmContract: stats.selectedFarm,
            earned: stats.earned || 0,
            calculatedReward: stats.calculatedReward || 0,
            draws: stats.draws || 0,
            wins: stats.wins || 0,
            loses: stats.loses || 0,
        };
    });

    res.json(items);
});

export default LapsDataRoutes;
