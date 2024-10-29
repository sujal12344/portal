import 'jest';
import { clearDatabase, closeDatabase, connect } from '../../testing/db';
import announcementsService from '../AnnouncementsService';

jest.mock('../../models/mongo');

const date = new Date(2022, 10, 30);

describe('AnnouncementsService', () => {
    beforeAll(async () => {
        await connect();
    });

    afterEach(async () => {
        await clearDatabase();
    });

    afterAll(async () => {
        await closeDatabase();
    });

    it('create & save announcement successfully', async () => {
        const savedAnnouncement = await announcementsService.create({
            expireDateTime: date,
            imageUri: '',
            isActive: false,
            links: [],
            releaseDateTime: date,
            key: 'test',
        });
        expect(savedAnnouncement.key).toBeDefined();
    });

    it('finds created announcement', async () => {
        await announcementsService.create({
            expireDateTime: date,
            imageUri: '',
            isActive: false,
            links: [],
            releaseDateTime: date,
            key: 'test',
        });

        const existingAnnouncement = await announcementsService.findByKey('test');
        expect(existingAnnouncement).not.toBeNull();
    });

    describe('finds announcements', () => {
        beforeEach(async () =>
            Promise.all(
                [
                    {
                        expireDateTime: date,
                        imageUri: '',
                        isActive: true,
                        links: [],
                        releaseDateTime: date,
                        key: 'an-active',
                    },
                    {
                        expireDateTime: date,
                        imageUri: '',
                        isActive: false,
                        links: [],
                        releaseDateTime: date,
                        key: 'an-inactive',
                    },
                ].map((an) => announcementsService.create(an)),
            ),
        );

        it('all', async () => {
            const announcements = await announcementsService.getAll();
            expect(announcements).toHaveLength(2);
        });

        it('with not active correctly', async () => {
            const announcements = await announcementsService.getAll(false);
            expect(announcements).toHaveLength(1);
            expect(announcements[0].key).toEqual('an-inactive');
        });

        it('with active correctly', async () => {
            const announcements = await announcementsService.getAll(true);
            expect(announcements).toHaveLength(1);
            expect(announcements[0].key).toEqual('an-active');
        });
    });
});
