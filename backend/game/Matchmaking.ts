import { redisClient } from '../cache';

const MATCHMAKING_DISABLED = 'MATCHMAKING_DISABLED';

export default class Matchmaking {
    public static checkIsAvailable(): Promise<boolean> {
        return new Promise<boolean>((resolve) => {
            redisClient.get(MATCHMAKING_DISABLED, (err, reply) => {
                if (err) return resolve(false);
                return resolve(!reply);
            });
        });
    }
}
