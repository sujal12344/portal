import express from 'express';
import DuckModel from '../models/duck';
import PlayerModel from '../models/player';

const PlayerRouter = express.Router();

PlayerRouter.get('/state', async (req, res) => {
    const address = res.locals.address;
    const [ducksCount, player, rentedDuck] = await Promise.all([
        DuckModel.find({ owner: address }).countDocuments(),
        PlayerModel.findOne({ address }, { autoSelectFarm: true }).lean(),
        DuckModel.GetRentedDuck(address).then((duck) =>
            !duck ? null : DuckModel.findOne({ _id: duck['_id'] }, { rentedBy: true }),
        ),
    ]);

    res.json({
        ...player,
        ducksCount,
        rentedDuck,
    });
});

PlayerRouter.patch('/autoSelectFarm', express.json(), async (req, res) => {
    const address = res.locals.address;

    await PlayerModel.updateOne({ address }, { autoSelectFarm: req.body.farmContract || null });

    res.status(204);
    res.send(null);
});

export default PlayerRouter;
