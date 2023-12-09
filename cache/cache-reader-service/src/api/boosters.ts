import express from 'express';

import { apiEntityResolver } from '../domain/api';
import boostersService from '../services/boosters-services';

const boostersRouter = express.Router();

boostersRouter.get('/boosters/:address', async (req, res) => {
    return apiEntityResolver(async () => {
        const { address } = req.params;
        const data = await boostersService.getUserBoosters(address);
        return { entity: data };
    }, res);
});

export default boostersRouter;
