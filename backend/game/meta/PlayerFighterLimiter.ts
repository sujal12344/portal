import { redisClient } from '../../cache';

export default class PlayerFighterLimiter {
    public static readonly MAX_ALLOWED = 30;

    private static getTimeKey(): string {
        return Math.trunc(Date.now() / 60e3).toString(10);
    }

    private static async getRPM(key: string): Promise<number> {
        return new Promise((resolve, reject) => {
            redisClient.get(key, (err, value) => {
                if (err) return reject(err);
                return resolve(Number(value));
            });
        });
    }

    private static async createRPM(key: string): Promise<void> {
        return new Promise((resolve, reject) => {
            redisClient.set(key, '1', 'EX', 60, (err, _value) => {
                if (err) return reject(err);
                return resolve(void 0);
            });
        });
    }

    private static incrementRPM(key: string): Promise<void> {
        return new Promise((resolve, reject) => {
            redisClient.incrby(key, 1, (err, _value) => {
                if (err) return reject(err);
                return resolve(void 0);
            });
        });
    }

    public static async getIncrementRPM(address: string, prefix: string): Promise<number> {
        const key = `${prefix}_${address}_${this.getTimeKey()}`;
        let currentCount = await this.getRPM(key);

        if (!currentCount) {
            currentCount = 0;
            await this.createRPM(key);
        } else {
            await this.incrementRPM(key);
        }

        return currentCount;
    }
}
