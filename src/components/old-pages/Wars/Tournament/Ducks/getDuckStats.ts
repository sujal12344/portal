import { IDuckStats, IDuckType } from '$shared/types';

const initialStats: IDuckStats = {
    draw: 0,
    wins: 0,
    loses: 0,
    games: 0,
    earned: 0,
    selectedFarm: '',
};

export default function getDuckStats(duck: IDuckType, gid: string): IDuckStats {
    if (!duck.stats || !duck.stats[gid]) return { ...initialStats };
    return {
        ...initialStats,
        ...duck.stats[gid],
    };
}
