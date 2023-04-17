import { Schema } from 'mongoose';

import type { Announcement, AnnouncementModelType } from './types';
import { cacheMongoose } from '../index';

const { Types } = Schema;

export const AnnouncementSchema = new Schema<Announcement, AnnouncementModelType>({
    key: { type: Types.String, index: true, unique: true },
    imageUri: Types.String,
    releaseDateTime: Types.Date,
    expireDateTime: Types.Date,
    links: Types.Array,
    isActive: Types.Boolean,
});

const announcementsModel = cacheMongoose.model<Announcement, AnnouncementModelType>(
    'Announcement',
    AnnouncementSchema,
    'announcements',
);

export default announcementsModel;
