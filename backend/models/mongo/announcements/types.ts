import { Model } from 'mongoose';

import { Announcement as AnnouncementType } from '$shared/types';

export type Announcement = AnnouncementType;

export type AnnouncementModelType = Model<Announcement>;
