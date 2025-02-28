import express from 'express';
import FarmModel from '../../models/mongo/farm';
import DuckModel from '../models/duck';
import GameModel from '../models/game';
import PlayerModel from '../models/player';

const FarmsRouter = express.Router();

FarmsRouter.get('/', async (req, res) => {
    const list = await FarmModel.getFromCache();

    res.json(list);
});

FarmsRouter.patch('/:gid/:farmContract', async (req, res) => {
    const address = res.locals.address;
    const selectedFarmKey = `state.${req.params.gid}.selectedFarm`;
    try {
        const playerExists = await PlayerModel.countDocuments({ address });
        if (!playerExists) await PlayerModel.create({ address });
        const { modifiedCount } = await PlayerModel.updateOne(
            { address, [selectedFarmKey]: { $exists: false } },
            { [selectedFarmKey]: req.params.farmContract },
        );
        if (modifiedCount) {
            await Promise.all([
                DuckModel.updateMany({ owner: address }, { farmContract: req.params.farmContract }),
                GameModel.updateOne(
                    { _id: req.params.gid },
                    {
                        $inc: { [`farmsStats.${req.params.farmContract}.players`]: 1 },
                    },
                ),
            ]);
        }
        res.status(204);
    } catch (e) {
        res.status(422);
    } finally {
        res.json(null);
    }
});

export default FarmsRouter;
