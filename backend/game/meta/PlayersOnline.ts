import { redisClient } from '../../cache';

const PLAYERS_ONLINE_KEY = 'PLAYERS_ONLINE';

export default class PlayersOnline {
    public static reset(): Promise<void> {
        return new Promise((resolve, reject) => {
            redisClient.set(PLAYERS_ONLINE_KEY, '0', (err, _reply) => {
                if (err) reject(err);
                else resolve();
            });
        });
    }

    public static count(): Promise<number> {
        return new Promise((resolve, reject) => {
            redisClient.get(PLAYERS_ONLINE_KEY, (err, reply) => {
                if (err) reject(err);
                else resolve(parseInt(reply, 10) || 0);
            });
        });
    }

    public static incr(): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            redisClient.incrby(PLAYERS_ONLINE_KEY, 1, (err) => {
                if (err) reject(err);
                else resolve();
            });
        });
    }

    public static decr(): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            redisClient.incrby(PLAYERS_ONLINE_KEY, -1, (err) => {
                if (err) reject(err);
                else resolve();
            });
        });
    }
}
