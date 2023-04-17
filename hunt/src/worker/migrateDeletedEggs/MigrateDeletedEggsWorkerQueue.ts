import Queue from 'bull';
import { configService } from '../../config/ConfigService';
import { HUNT_WORKER_PREFIX } from '../../constants';
import { redisOptsFromUrl } from '../../domain/net';

const prefix = HUNT_WORKER_PREFIX;
const REDIS_URL = configService.getValue('REDIS_URL');

const MigrateDeletedEggsQueue = new Queue('MigrateDeletedEggsQueue', {
    prefix,
    redis: redisOptsFromUrl(REDIS_URL),
});

export { MigrateDeletedEggsQueue };
