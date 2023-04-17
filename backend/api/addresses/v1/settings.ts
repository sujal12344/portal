import express from 'express';

import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';

import userSettingsService from '../../../services/UserSettingsService';

const addressSettingsRouter = express.Router();

addressSettingsRouter.get('/:address/settings', async (req, res) => {
    const { address } = req.params;

    try {
        const settings = await userSettingsService.getAll(address);

        res.status(200).json({ data: settings });
    } catch (e) {
        logError(e, '[ERROR][GET SETTINGS]', address);
        httpClientErrorHandler(e, res);
    }
});

addressSettingsRouter.patch('/:address/settings', express.json(), async (req, res) => {
    const { address } = req.params;

    try {
        const settings = await userSettingsService.set(address, req.body);

        res.status(200).json({ data: settings });
    } catch (e) {
        logError(e, '[ERROR][UPDATE SETTINGS]', address);
        httpClientErrorHandler(e, res);
    }
});
export default addressSettingsRouter;
