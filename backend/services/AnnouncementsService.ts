import { FilterQuery } from 'mongoose';

import type { Announcement } from '$shared/types';

import AnnouncementsModel, { AnnouncementModelType } from '../models/mongo/announcements';

class AnnouncementsService {
    async getAll(isActive?: boolean): Promise<Announcement[]> {
        const params: FilterQuery<AnnouncementModelType> = {};

        if (isActive !== undefined) {
            params.isActive = isActive;
        }

        return AnnouncementsModel.find(params).lean() ?? [];
    }

    async findByKey(key: string, lean = true): Promise<Announcement | null> {
        return AnnouncementsModel.findOne({ key }).lean(lean);
    }

    async create(announcement: Announcement): Promise<Announcement> {
        return AnnouncementsModel.create(announcement);
    }
}

const announcementsService = new AnnouncementsService();

export default announcementsService;
