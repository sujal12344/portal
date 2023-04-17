import { TFunction } from 'react-i18next';

import { IProps as StatisticsProps } from '../../components/Statistics';

const getBuyMantleStatistics = ({ t, level }: { t: TFunction; level: number }): StatisticsProps['items'] => [
    {
        title: t('duckpage.wars_tab.buy_mantle.mantle_level'),
        value: `${level} lvl`,
    },
    {
        title: t('duckpage.wars_tab.buy_mantle.est_reward'),
        value: '0.8 CF/mo',
    },
    {
        title: t('duckpage.wars_tab.buy_mantle.est_payback'),
        value: t('duckpage.wars_tab.buy_mantle.payback_value', { value: 11 }),
    },
];

export default getBuyMantleStatistics;
