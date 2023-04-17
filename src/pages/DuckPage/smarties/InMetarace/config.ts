import { TFunction } from 'react-i18next';

import { IProps as StatisticsProps } from '../../components/Statistics';

type TGetStatisticsItems = {
    t: TFunction;
    canBeUnstaked: boolean;
    unlockTimer: string;
};

const getStatisticsItems = ({ t, canBeUnstaked, unlockTimer }: TGetStatisticsItems): StatisticsProps['items'] => [
    {
        title: t('duckpage.main_tab.in_metarace.statistics.can_be_unstaked'),
        value: canBeUnstaked ? t('duckpage.main_tab.in_metarace.statistics.now') : unlockTimer,
    },
];

export default getStatisticsItems;
