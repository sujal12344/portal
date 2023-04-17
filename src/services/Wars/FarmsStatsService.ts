import type { WarsFarmsStats, WarsState } from '$shared/types';

export default class FarmsStatsService {
    public static getFarmStats(farmContract: string, wars: WarsState): WarsFarmsStats {
        const initialStats: WarsFarmsStats = {
            wins: 0,
            games: 0,
            players: 0,
            earned: 0,
            ducksCount: 0,
        };

        return Object.assign(initialStats, wars.farmsStats[farmContract] || {});
    }
}
