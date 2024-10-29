import cheatsDetectionService from '../../CheatsDetectionService';
import { ONE_MINUTE } from '../../constants';
import userLocationsRepository from '../../repository/user-locations';
import cheatsService from '../../services/cheats';
import {
    CheatDetectionWorkerMaintainQueue,
    CheatDetectionWorkerQueue,
    GetCheatsWorkerQueue,
} from './CheatDetectionWorkerQueue';

const LIMIT = 1000;
const THREADS = 10;

export default async function CheatDetectionWorker(): Promise<void> {
    CheatDetectionWorkerMaintainQueue.process(1, async (job, done) => {
        try {
            const time30MinutesAgo = new Date(Date.now() - 30 * ONE_MINUTE);
            const locations = await userLocationsRepository.getUserLocationsWithoutMeta({
                limit: LIMIT,
                since: time30MinutesAgo,
            });

            locations.forEach((location, index) =>
                CheatDetectionWorkerQueue.add({ location, index, totalCount: locations.length, job }),
            );

            done();
        } catch (error) {
            done(error);
        }
    });

    CheatDetectionWorkerQueue.process(THREADS, async ({ data }, done) => {
        try {
            const { location, index, totalCount, job } = data;
            await cheatsDetectionService.calculateSpeed(location);
            job.progress((totalCount / index) * 100);
            done();
        } catch (error) {
            done(error);
        }
    });

    GetCheatsWorkerQueue.process(1, async (_, done) => {
        try {
            await cheatsService.detectCheaters();
            done();
        } catch (error) {
            done(error);
        }
    });
}
