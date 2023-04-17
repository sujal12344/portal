import express from 'express';

import { logError } from '$shared/services/log';
import { httpClientErrorHandler } from '$shared/domain/exceptions';

import appConfigService from '../services/AppConfigService';

const appConfigsRouter = express.Router();

appConfigsRouter.get('/configs', async (req, res) => {
    try {
        const appConfigs = await appConfigService.getAll();

        res.status(200).json(appConfigs);
    } catch (e) {
        logError(e, '[ERROR][GET CONFIGS]');
        httpClientErrorHandler(e, res);
    }
});

export default appConfigsRouter;
