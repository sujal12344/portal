import { TFunction } from 'react-i18next';

import { CollectiveFarmBalance } from '$shared/services/prices-and-balance';
import { IDuckWarsStats } from '$shared/types/games';

import { IProps as StatisticsProps } from '../../components/Statistics';

type TGetStatsValues = {
    lastRoundMatches: number;
    lastRoundReward: number;
    totalReward: number;
    totalMatches: number;
    winrate: number;
};

const getStatsValues = (stats): TGetStatsValues => {
    const { games: lastRoundMatches = 0, earned: lastRoundReward = 0 } = stats[0] || {};

    const initialValues = {
        lastRoundMatches,
        lastRoundReward,
        totalReward: 0,
        totalMatches: 0,
        totalWins: 0,
        winrate: 0,
    };

    if (!stats.length) {
        return initialValues;
    }

    const calculatedStats = stats.reduce(
        ({ totalReward, totalMatches, totalWins }, { earned = 0, games = 0, wins = 0 }) => ({
            ...initialValues,
            totalReward: totalReward + earned,
            totalMatches: totalMatches + games,
            totalWins: totalWins + wins,
        }),
        initialValues,
    );

    return { ...calculatedStats, winrate: (calculatedStats.totalWins * 100) / calculatedStats.totalMatches };
};

interface IGetStatistics {
    t: TFunction;
    stats?: IDuckWarsStats['stats'];
    currentFarm?: CollectiveFarmBalance;
    selectFarm?: CollectiveFarmBalance;
    lvl: number | undefined;
}

const getStatistics = (params: IGetStatistics): StatisticsProps['items'] => {
    const { t, stats = {}, currentFarm, selectFarm, lvl } = params;
    const statsArr = Object.values(stats);

    const { lastRoundMatches, lastRoundReward, totalMatches, totalReward, winrate } = getStatsValues(statsArr);

    const statistics = [] as StatisticsProps['items'];

    if (currentFarm) {
        statistics.push({
            title: t('duckpage.main_tab.in_wars.statistics.collective_farm'),
            value: currentFarm.title,
        });
    }

    statistics.push({
        title: t('duckpage.main_tab.in_wars.statistics.winrate'),
        value: `${winrate.toFixed(2)}%`,
    });

    if (selectFarm) {
        statistics.push({
            title: t('duckpage.main_tab.in_wars.statistics.next_collective_farm'),
            value: selectFarm.title,
        });
    }

    if (lvl) {
        statistics.push({
            title: t('duckpage.main_tab.in_wars.statistics.mantle'),
            value: `${lvl} LVL`,
        });
    }

    statistics.push(
        {
            title: t('duckpage.main_tab.in_wars.statistics.last_round_reward'),
            value: String(lastRoundReward.toFixed(7)),
        },
        {
            title: t('duckpage.main_tab.in_wars.statistics.last_round_matches'),
            value: String(lastRoundMatches),
        },
        {
            title: t('duckpage.main_tab.in_wars.statistics.total_reward'),
            value: String(totalReward.toFixed(7)),
        },
        {
            title: t('duckpage.main_tab.in_wars.statistics.total_matches'),
            value: String(totalMatches),
        },
    );

    return statistics;
};

export default getStatistics;
