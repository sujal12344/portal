import express from 'express';

import { ACHIEVEMENT_TYPES } from '$shared/constants';

const achievementRoutes = express.Router();

achievementRoutes.get('/nft/achievement', async (req, res) => {
    if (!ACHIEVEMENT_TYPES || Object.keys(ACHIEVEMENT_TYPES).length === 0) {
        return res.sendStatus(404);
    }

    return res.json(ACHIEVEMENT_TYPES);
});

export default achievementRoutes;
