import { Announcement } from '$shared/types';
import 'jest';
import { clearDatabase, closeDatabase, connect } from '../../testing/db';
import announcementsService from '../AnnouncementsService';
import userAnnouncementsService from '../UserAnnouncementsService';

jest.mock('../../models/mongo');

const date = new Date(2022, 10, 30);

describe('UserAnnouncementsService', () => {
    let announcement: Announcement | null = null;

    beforeAll(async () => {
        await connect();
    });

    beforeEach(async () => {
        announcement = await announcementsService.create({
            expireDateTime: date,
            imageUri: '',
            isActive: false,
            key: 'announcement',
            links: [],
            releaseDateTime: date,
        });

        announcement = await announcementsService.findByKey(announcement.key, false);
    });

    afterEach(async () => {
        await clearDatabase();
    });

    afterAll(async () => {
        await closeDatabase();
    });

    it('create & save announcement successfully', async () => {
        const savedAnnouncement = await userAnnouncementsService.create({
            announcement,
            id: 'bob',
            isAnnouncementNew: false,
            isViewed: false,
            userAddress: '',
        });
        expect(savedAnnouncement).toMatchObject({
            announcement,
            id: 'bob',
            isAnnouncementNew: false,
            isViewed: false,
            userAddress: '',
        });
    });

    it('gets userAnnouncement by userAddress when UserAnnouncement dont exist', async () => {
        await announcementsService.create({
            expireDateTime: date,
            imageUri: '',
            isActive: true,
            key: 'announcement-2',
            links: [],
            releaseDateTime: date,
        });
        const userAnnouncements = await userAnnouncementsService.getByUserAddress('user-1');

        expect(userAnnouncements).toMatchObject([
            {
                announcement: {
                    expireDateTime: date,
                    imageUri: '',
                    isActive: true,
                    key: 'announcement-2',
                    links: [],
                    releaseDateTime: date,
                },
                isAnnouncementNew: true,
                isViewed: false,
                userAddress: 'user-1',
            },
        ]);

        await userAnnouncementsService.create({
            announcement,
            id: 'bob',
            isAnnouncementNew: false,
            isViewed: false,
            userAddress: '',
        });
    });

    it('gets userAnnouncement by userAddress', async () => {
        await userAnnouncementsService.create({
            announcement,
            id: 'bob',
            isAnnouncementNew: false,
            isViewed: false,
            userAddress: 'user-1',
        });
        const userAnnouncements = await userAnnouncementsService.getByUserAddress('user-1');

        expect(userAnnouncements).toMatchObject([
            {
                announcement: {
                    expireDateTime: date,
                    imageUri: '',
                    isActive: false,
                    key: 'announcement',
                    links: [],
                    releaseDateTime: date,
                },
                id: 'bob',
                isAnnouncementNew: false,
                isViewed: false,
                userAddress: 'user-1',
            },
        ]);
    });

    it('gets userAnnouncement by userAddress withParams', async () => {
        await userAnnouncementsService.create({
            announcement,
            id: 'bob',
            isAnnouncementNew: false,
            isViewed: false,
            userAddress: 'user-1',
        });
        expect(await userAnnouncementsService.getByUserAddress('user-1', false)).toHaveLength(1);
        expect(await userAnnouncementsService.getByUserAddress('user-1', true)).toHaveLength(0);
        expect(await userAnnouncementsService.getByUserAddress('user-1')).toHaveLength(1);
    });

    it('updates viewed state of announcement', async () => {
        const userAddress = 'bob-hash';

        const announcement2 = await announcementsService.create({
            expireDateTime: date,
            imageUri: '',
            isActive: false,
            key: 'announcement-2',
            links: [],
            releaseDateTime: date,
        });

        await userAnnouncementsService.bulkCreate([
            {
                announcement,
                id: 'announcement-1',
                isAnnouncementNew: false,
                isViewed: false,
                userAddress,
            },
            {
                announcement: announcement2,
                id: 'announcement-2',
                isAnnouncementNew: false,
                isViewed: false,
                userAddress,
            },
        ]);

        const updatedAnnouncement = await userAnnouncementsService.update(userAddress, announcement.key, false, true);

        expect(updatedAnnouncement.isViewed).toBeTruthy();
        expect(updatedAnnouncement.isAnnouncementNew).toBeFalsy();

        const announcements = await userAnnouncementsService.getByUserAddress(userAddress, undefined, true);

        expect(announcements).toMatchObject([
            {
                // TODO: find a better way to distinguish between leaned obj and original one from mongodb
                announcement: (announcement as any).toJSON(),
                id: 'announcement-1',
                isAnnouncementNew: false,
                isViewed: true,
                userAddress,
            },
        ]);
    });

    it('bulk inserts all active announcements', async () => {
        const userAddress = 'bob-hash';

        const announcement2 = await announcementsService.create({
            expireDateTime: date,
            imageUri: '',
            isActive: true,
            key: 'announcement-2',
            links: [],
            releaseDateTime: date,
        });

        const announcement3 = await announcementsService.create({
            expireDateTime: date,
            imageUri: '',
            isActive: true,
            key: 'announcement-3',
            links: [],
            releaseDateTime: date,
        });

        await userAnnouncementsService.bulkUpdate(userAddress, undefined, true);

        const announcements = await userAnnouncementsService.getByUserAddress(userAddress, undefined, true);

        expect(
            announcements.sort((a, b) =>
                a.announcement.key > b.announcement.key ? 1 : b.announcement.key > a.announcement.key ? -1 : 0,
            ),
        ).toMatchObject([
            {
                // TODO: find a better way to distinguish between leaned obj and original one from mongodb
                announcement: (announcement2 as any).toJSON(),
                isAnnouncementNew: true,
                isViewed: true,
                userAddress,
            },
            {
                announcement: (announcement3 as any).toJSON(),
                isAnnouncementNew: true,
                isViewed: true,
                userAddress,
            },
        ]);
    });
});
