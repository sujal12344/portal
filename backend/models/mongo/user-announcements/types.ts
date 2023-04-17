import { Model } from 'mongoose';

import { UserAnnouncement as UserAnnouncementType } from '$shared/types';

export type UserAnnouncement = UserAnnouncementType;

export type UserAnnouncementModelType = Model<UserAnnouncement>;
