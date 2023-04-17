import Queue, { type Job } from 'bull';
import { configService } from '../../config/ConfigService';
import { HUNT_WORKER_PREFIX } from '../../constants';
import { redisOptsFromUrl } from '../../domain/net';
import { TUserLocation } from '../../config/types';

const prefix = HUNT_WORKER_PREFIX;
const REDIS_URL = configService.getValue('REDIS_URL');
const redis = redisOptsFromUrl(REDIS_URL);

const CheatDetectionWorkerMaintainQueue = new Queue('CheatDetectionWorkerMaintainQueue', {
    prefix,
    redis,
});

const CheatDetectionWorkerQueue = new Queue<{
    location: TUserLocation;
    index: number;
    totalCount: number;
    job: Job;
}>('CheatDetectionWorkerQueue', {
    prefix,
    redis,
});

const GetCheatsWorkerQueue = new Queue('GetCheatsWorkerQueue', {
    prefix,
    redis,
});

export { CheatDetectionWorkerQueue, CheatDetectionWorkerMaintainQueue, GetCheatsWorkerQueue };
