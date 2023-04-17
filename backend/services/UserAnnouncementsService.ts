import { randomUUID } from 'crypto';
import type { UserAnnouncement } from '$shared/types';

import UserAnnouncementsModel from '../models/mongo/user-announcements';
import announcementsService from './AnnouncementsService';

class UserAnnouncementsService {
    announcementService = announcementsService;

    async getByUserAddress(userAddress: string, isNew?: boolean, isViewed?: boolean): Promise<UserAnnouncement[]> {
        // We have to get all user announcements, as we will need to make intersaction later to detect which Announcement
        // we didn't show yet
        const existingUserAnnouncements: UserAnnouncement[] = await UserAnnouncementsModel.find({ userAddress })
            .populate('announcement')
            .lean();

        const announcementsKeys = new Set(existingUserAnnouncements.map((an) => an.announcement.key));

        // If announcement is not within UserAnnouncements - it means user hasn't interacted with it yet
        const announcements =
            (isNew === undefined || isNew) && (isViewed === undefined || !isViewed)
                ? await this.announcementService.getAll(true)
                : [];

        const potentialAnnouncements = announcements
            .filter(({ key }) => !announcementsKeys.has(key))
            .map(
                (announcement): UserAnnouncement => ({
                    announcement,
                    userAddress,
                    isAnnouncementNew: true,
                    isViewed: false,
                    id: randomUUID(),
                }),
            );

        return [...existingUserAnnouncements, ...potentialAnnouncements].filter(
            (an) =>
                (isNew === undefined || isNew === an.isAnnouncementNew) &&
                (isViewed === undefined || an.isViewed == isViewed),
        );
    }

    async create(userAnnouncement: UserAnnouncement): Promise<UserAnnouncement> {
        return UserAnnouncementsModel.create(userAnnouncement);
    }

    async bulkCreate(userAnnouncements: UserAnnouncement[]): Promise<UserAnnouncement[]> {
        return UserAnnouncementsModel.create(userAnnouncements);
    }

    async update(
        userAddress: string,
        announcementKey: string,
        isNew?: boolean,
        isViewed?: boolean,
    ): Promise<UserAnnouncement> {
        const userAnnouncements = await this.getByUserAddress(userAddress);

        const userAnnouncementToUpdate = userAnnouncements.find(
            (userAnnouncement) => userAnnouncement.announcement.key === announcementKey,
        );

        if (isViewed !== undefined) {
            userAnnouncementToUpdate.isViewed = isViewed;
        }

        if (isNew !== undefined) {
            userAnnouncementToUpdate.isAnnouncementNew = isNew;
        }

        return UserAnnouncementsModel.findOneAndUpdate(
            {
                userAddress,
                id: userAnnouncementToUpdate.id,
            },
            userAnnouncementToUpdate,
            { upsert: true, new: true, lean: true },
        );
    }

    async bulkUpdate(userAddress: string, isNew?: boolean, isViewed?: boolean): Promise<UserAnnouncement[]> {
        const userAnnouncements = await this.getByUserAddress(userAddress);

        for (const announcement of userAnnouncements) {
            if (isViewed !== undefined) {
                announcement.isViewed = isViewed;
            }

            if (isNew !== undefined) {
                announcement.isAnnouncementNew = isNew;
            }
        }

        await UserAnnouncementsModel.bulkWrite(
            userAnnouncements.map((doc) => ({
                updateOne: {
                    filter: { id: doc.id },
                    update: doc,
                    upsert: true,
                },
            })),
        );

        return userAnnouncements;
    }
}

const userAnnouncementsService = new UserAnnouncementsService();

export default userAnnouncementsService;
