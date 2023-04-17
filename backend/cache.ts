import redis from 'redis';

export const redisClient = redis.createClient({ url: process.env.REDIS_URL });

export function getCacheData<T = any>(storeKey: string): Promise<T | null> {
    return new Promise((resolve, reject) => {
        redisClient.get(storeKey, (err, data) => {
            if (err) reject(err);
            else {
                try {
                    if (!data) return resolve(null);
                    resolve(JSON.parse(data));
                } catch (e) {
                    resolve(null);
                }
            }
        });
    });
}

export function setCacheData<T>(storeKey: string, data: T, ttl?: number): Promise<void> {
    return new Promise((resolve, reject) => {
        const cb = (err) => {
            if (err) reject(err);
            else resolve();
        };
        if (ttl) {
            redisClient.set(storeKey, JSON.stringify(data), 'PX', ttl, cb);
        } else {
            redisClient.set(storeKey, JSON.stringify(data), cb);
        }
    });
}

export function removeCachedData(storeKey: string): Promise<void> {
    return new Promise((resolve, reject) => {
        redisClient.del(storeKey, (err) => {
            if (err) reject(err);
            else resolve();
        });
    });
}
