import { URL } from 'url';
import type { RedisOptions } from 'ioredis';

// eslint-disable-next-line import/prefer-default-export
export function redisOptsFromUrl(urlString = 'redis://127.0.0.1:6379'): RedisOptions {
    const redisOpts: RedisOptions = {};

    try {
        const redisUrl = new URL(urlString);
        redisOpts.port = Number(redisUrl.port) || 6379;
        redisOpts.host = redisUrl.hostname;
        redisOpts.db = redisUrl.pathname ? Number(redisUrl.pathname.split('/')[1]) : 0;
        if (redisUrl.password) redisOpts.password = redisUrl.password;
        if (redisUrl.username) redisOpts.username = redisUrl.username;
    } catch (e) {
        console.error(e);
        return undefined;
    }
    return redisOpts;
}
