import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { filterByDatePeriod, timePeriodTitle } from '../../utils';

import st from '../../Statistics.module.scss';
import TotalItem from '../TotalItem';
import useMarketplaceStatistics from '../../hooks/useMarketplaceStatistics';
import StatisticsFilters from '../StatisticsFilters';
import { MarketplaceStatistics, MarketplaceStatisticsStats } from '$shared/types/cache-api';
import { ANIMAL_TYPE_BY_PREFIX } from '$shared/constants';
import useDailyMarketplaceStatistics from '../../hooks/useDailyMarketplaceStatistics';
import Chart from './Chart';

const Statistics: FC = () => {
    const { t } = useTranslation(['StatisticsPage', 'translations'], { nsMode: 'fallback' });
    const { data: auctionsStatistics } = useMarketplaceStatistics();
    const { data: dailyAuctionsStatistics = [] } = useDailyMarketplaceStatistics();
    const title = timePeriodTitle(t);
    const conversor = { ...ANIMAL_TYPE_BY_PREFIX, ARTEFACT: 'items', MANTLE: 'mantles', PETE: 'petes' };

    if (!auctionsStatistics) return null;

    const itemListByTime: MarketplaceStatistics[] = filterByDatePeriod(auctionsStatistics);

    const totalItemByTime = itemListByTime.reduce(
        (acc, item) => {
            const stats = item.stats;
            acc.created += stats.created || 0;
            acc.cancelled += stats.cancelled || 0;
            acc.open += stats.open || 0;
            acc.finished += stats.finished || 0;
            return acc;
        },
        { created: 0, cancelled: 0, open: 0, finished: 0 } as MarketplaceStatisticsStats,
    );

    return (
        <div className={st.container}>
            <StatisticsFilters filterByTimePeriod />
            <h2 className={st.label}>{title}</h2>
            <div className={`${st.totals} xmas-bg-dark`}>
                <div className="xmas-bg-slight-lighter">
                    <h6 className={st.h6}>{t('marketplace.total')}</h6>
                    {Object.entries(totalItemByTime).map(([key, value]) => (
                        <TotalItem key={key} title={t(`marketplace.${key}`)} value={String(value)} />
                    ))}
                </div>
                {itemListByTime.map((item) => {
                    if (!item.type) return;
                    const tKey = conversor[item.type] as string;
                    const itemKey = `animals.${tKey.toLowerCase()}s`;
                    let itemName = t(itemKey);

                    if (itemKey === itemName) {
                        itemName = t(`marketplace.${tKey}`);
                    }

                    return (
                        <div key={item.type} className="xmas-bg-slight-lighter">
                            <h6 className={st.h6}>{itemName}</h6>
                            {Object.entries(item.stats).map(([key, value]) => (
                                <TotalItem
                                    key={`${item.type}-${key}`}
                                    title={t(`marketplace.${key}`)}
                                    value={String(value)}
                                />
                            ))}
                        </div>
                    );
                })}
            </div>
            <Chart data={dailyAuctionsStatistics} t={t} conversor={conversor} />
        </div>
    );
};

export default Statistics;
