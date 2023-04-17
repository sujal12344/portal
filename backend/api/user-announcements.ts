import express from 'express';
import { ParsedQs } from 'qs';

import { logError } from '$shared/services/log';
import { httpClientErrorHandler } from '$shared/domain/exceptions';

import userAnnouncementsService from '../services/UserAnnouncementsService';

const userAnnouncementsRouter = express.Router();

function getBooleanFromQuery(query: ParsedQs, field: string): boolean | undefined {
    return query.hasOwnProperty(field) ? query[field] === 'true' : undefined;
}

userAnnouncementsRouter.get('/users/:userAddress/announcements', async (req, res) => {
    const { userAddress } = req.params;
    const isViewed = getBooleanFromQuery(req.query, 'isViewed');
    const isNew = getBooleanFromQuery(req.query, 'isNew');

    try {
        const announcements = await userAnnouncementsService.getByUserAddress(userAddress, isNew, isViewed);

        res.status(200).json(announcements);
    } catch (e) {
        logError(e, '[ERROR][GET USER ANNOUNCEMENTS]', userAddress);
        httpClientErrorHandler(e, res);
    }
});

userAnnouncementsRouter.patch(
    '/users/:userAddress/announcements/:announcementKey',
    express.json(),
    async (req, res) => {
        const { userAddress, announcementKey } = req.params;
        const { isNew, isViewed } = req.body;

        try {
            const announcement = await userAnnouncementsService.update(userAddress, announcementKey, isNew, isViewed);

            res.status(200).json(announcement);
        } catch (e) {
            logError(e, '[ERROR][UPDATE USER ANNOUNCEMENT]', userAddress, announcementKey);
            httpClientErrorHandler(e, res);
        }
    },
);

userAnnouncementsRouter.patch('/users/:userAddress/announcements', express.json(), async (req, res) => {
    const { userAddress } = req.params;
    const { isNew, isViewed } = req.body;

    try {
        const announcements = await userAnnouncementsService.bulkUpdate(userAddress, isNew, isViewed);

        res.status(200).json(announcements);
    } catch (e) {
        logError(e, '[ERROR][UPDATE USER ANNOUNCEMENTS]', userAddress);
        httpClientErrorHandler(e, res);
    }
});

export default userAnnouncementsRouter;
