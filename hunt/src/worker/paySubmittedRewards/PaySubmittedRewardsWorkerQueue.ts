import Queue from 'bull';
import { configService } from '../../config/ConfigService';
import { HUNT_WORKER_PREFIX } from '../../constants';
import { redisOptsFromUrl } from '../../domain/net';

const prefix = HUNT_WORKER_PREFIX;
const REDIS_URL = configService.getValue('REDIS_URL');
const redis = redisOptsFromUrl(REDIS_URL);

const PayDailySubmittedRewards = new Queue('PayDailySubmittedRewardsQueue', {
    prefix,
    redis,
});

const PayUserSubmittedRewards = new Queue('PayUserSubmittedRewardsQueue', {
    prefix,
    redis,
});

export { PayDailySubmittedRewards, PayUserSubmittedRewards };
