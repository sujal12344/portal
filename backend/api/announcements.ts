import express from 'express';

import { logError } from '$shared/services/log';
import { httpClientErrorHandler } from '$shared/domain/exceptions';

import announcementsService from '../services/AnnouncementsService';

const announcementsRouter = express.Router();

announcementsRouter.get('/announcements', async (req, res) => {
    try {
        const announcements = await announcementsService.getAll();

        res.status(200).json(announcements);
    } catch (e) {
        logError(e, '[ERROR][GET ANNOUNCEMENTS]');
        httpClientErrorHandler(e, res);
    }
});

announcementsRouter.get('/announcements/:key', async (req, res) => {
    const { key } = req.params;

    try {
        const announcements = await announcementsService.findByKey(key);

        res.status(200).json(announcements);
    } catch (e) {
        logError(e, '[ERROR][GET ANNOUNCEMENT]', key);
        httpClientErrorHandler(e, res);
    }
});

announcementsRouter.post('/announcements', express.json(), async (req, res) => {
    try {
        const announcements = await announcementsService.create(req.body);

        res.status(200).json(announcements);
    } catch (e) {
        logError(e, '[ERROR][CREATE AVAILABLE PERCHES]');
        httpClientErrorHandler(e, res);
    }
});

export default announcementsRouter;
