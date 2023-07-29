import express from 'express';

import turtlesService from '../../../services/TurtlesService';

const nftRoutes = express.Router();

nftRoutes.get('/nft/:id', async (req, res) => {
    const turtleId = req.params.id;

    const [turtleDetails] = await Promise.all([turtlesService.getOneTurtleDetails(turtleId).catch(() => null)]);

    if (turtleDetails == null) {
        return res.sendStatus(404);
    }

    return res.json({
        turtleDetails,
    });
});

export default nftRoutes;
