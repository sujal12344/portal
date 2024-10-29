import { Schema } from 'mongoose';

import { cacheMongoose } from '../index';
import type { UserAnnouncement, UserAnnouncementModelType } from './types';

const { Types } = Schema;

const UserAnnouncementSchema = new Schema<UserAnnouncement, UserAnnouncementModelType>({
    id: { type: Types.String, index: true, unique: true },
    userAddress: { type: Types.String, index: true },
    announcement: {
        type: Types.ObjectId,
        ref: 'Announcement',
    },
    isAnnouncementNew: Types.Boolean,
    isViewed: Types.Boolean,
});

const userAnnouncementsModel = cacheMongoose.model<UserAnnouncement, UserAnnouncementModelType>(
    'UserAnnouncement',
    UserAnnouncementSchema,
    'userAnnouncements',
);

export default userAnnouncementsModel;
