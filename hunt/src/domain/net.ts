import type { RedisOptions } from 'ioredis';
import { createServer } from 'net';
import { URL } from 'url';

import { log } from '../utils';

export const isPortTaken = (port: number): Promise<boolean> =>
    new Promise((resolve, reject) => {
        const tester = createServer()
            //eslint-disable-next-line @typescript-eslint/no-explicit-any
            .once('error', (err: any) => {
                if (err.code != 'EADDRINUSE') return reject(err);
                resolve(true);
            })
            .once('listening', () => {
                tester.once('close', () => resolve(false)).close();
            })
            .listen(port);
    });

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
        log('[ERROR][REDIS URI]', e);
        return undefined;
    }
    return redisOpts;
}
