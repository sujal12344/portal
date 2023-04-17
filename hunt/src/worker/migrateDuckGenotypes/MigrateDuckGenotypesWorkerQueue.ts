import Queue from 'bull';

import migrateDuckGenotypeWorker from './MigrateDuckGenotypesWorker';
import { configService } from '../../config/ConfigService';
import { mongoService } from '../../database';
import { HUNT_WORKER_PREFIX } from '../../constants';
import { redisOptsFromUrl } from '../../domain/net';
import { log } from '../../utils';

const REDIS_URL = configService.getValue('REDIS_URL');
const THREADS = 1;

const MigrateDuckGenotypeQueue = new Queue('MigrateDuckGenotypeQueue', {
    prefix: HUNT_WORKER_PREFIX,
    redis: redisOptsFromUrl(REDIS_URL),
});

MigrateDuckGenotypeQueue.process(THREADS, migrateDuckGenotypeWorker);

MigrateDuckGenotypeQueue.on('active', () => {
    log('Migration of missing duck genotypes is started');
});

MigrateDuckGenotypeQueue.on('progress', (_, { duckId, genotype, eggsCount }) => {
    log(`Migrate duck genotype: duckId ${duckId}, genotype ${genotype}, eggsCount ${eggsCount}`);
});

MigrateDuckGenotypeQueue.on('completed', async (_, result) => {
    log(
        `Migration of missing duck genotypes is completed: updated ${result.modified} of ${result.total} found records in GoldenEggs collection`,
    );
    await mongoService.getMongoose().disconnect();
    await MigrateDuckGenotypeQueue.empty();
    await MigrateDuckGenotypeQueue.close();
});

MigrateDuckGenotypeQueue.on('failed', async (job, error) => {
    log('[ERROR][MIGRATE MISSING DUCK GENOTYPES]', job.data, error);
    await mongoService.getMongoose().disconnect();
    await MigrateDuckGenotypeQueue.empty();
    await MigrateDuckGenotypeQueue.close();
});

export { MigrateDuckGenotypeQueue };
