import Queue from 'bull';

import { configService } from '../../config/ConfigService';
import { HUNT_WORKER_PREFIX } from '../../constants';
import { redisOptsFromUrl } from '../../domain/net';
import { log } from '../../utils';
import aggregateDuckProductivityWorker from './AggregateDuckProductivityWorker';

const REDIS_URL = configService.getValue('REDIS_URL');
const THREADS = 1;

const AggregateDuckProductivityQueue = new Queue('AggregateDuckProductivity', {
    prefix: HUNT_WORKER_PREFIX,
    redis: redisOptsFromUrl(REDIS_URL),
});

AggregateDuckProductivityQueue.process(THREADS, aggregateDuckProductivityWorker);

AggregateDuckProductivityQueue.on('active', () => {
    log('Duck productivity job is started');
});

AggregateDuckProductivityQueue.on('completed', async (_, result = 0) => {
    log(`Duck productivity job is completed: the data for ${result} unique genotypes is updated`);
});

AggregateDuckProductivityQueue.on('failed', async (job, error) => {
    log('[ERROR][AGGREGATE DUCK PRODUCTIVITY]', job.data, error);
});

export { AggregateDuckProductivityQueue };
