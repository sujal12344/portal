import { Queue } from 'bullmq';
import { redisOptsFromUrl } from './utils/redisOptions';

export default class BullQueues {
    public static readonly LAPQUEUE_NAME = 'LapQueue';

    public static readonly DUCKQUEUE_NAME = 'DuckQueue';

    public static readonly lapQueue = new Queue(this.LAPQUEUE_NAME, {
        connection: redisOptsFromUrl(process.env.REDIS_URL),
    });

    public static readonly duckQueue = new Queue(this.DUCKQUEUE_NAME, {
        connection: redisOptsFromUrl(process.env.REDIS_URL),
    });
}
