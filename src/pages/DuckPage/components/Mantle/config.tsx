import { TFunction } from 'react-i18next';

import { separateThousands } from '$/utils/formatNumber';

import { IProps as StatisticsProps } from '../Statistics';

type TGetStatistics = {
    withoutIncrease?: boolean;
    currentLevel: number;
    selectedLevel: number;
    t: TFunction;
};

const getStatistics = (params: TGetStatistics): StatisticsProps['items'] => {
    const { currentLevel, selectedLevel, t, withoutIncrease } = params;

    const statistics = [
        {
            title: t('duckpage.wars_tab.upgrade_mantle.current_level'),
            value: t('duckpage.wars_tab.upgrade_mantle.lvl', { value: currentLevel }),
        },
    ];

    if (!withoutIncrease) {
        statistics.push(
            {
                title: t('duckpage.wars_tab.upgrade_mantle.upgraded_level'),
                value: t('duckpage.wars_tab.upgrade_mantle.lvl', { value: selectedLevel }),
            },
            {
                title: t('duckpage.wars_tab.upgrade_mantle.increase_in_reward'),
                value: `${separateThousands(100 * selectedLevel)}%`,
            },
        );
    }

    return statistics;
};

export default getStatistics;
