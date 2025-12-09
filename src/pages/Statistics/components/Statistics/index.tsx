import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import useNftStatistics from '../../hooks/useNftStatistics';
import Chart from '../Chart';
import { ANIMAL_TYPE_BY_PREFIX } from '$shared/constants';
import { ANIMAL_PREFIXES } from '$shared/enums';

import st from '../../Statistics.module.scss';
import TotalItem from '../TotalItem';

const Statistics: FC = () => {
    const { t } = useTranslation(['StatisticsPage', 'translations'], { nsMode: 'fallback' });
    const { data: nftsStatistics = [] } = useNftStatistics();

    const totalItemsAllTime = nftsStatistics.map((nftStatistic) => ({
        type: nftStatistic.type,
        ...nftStatistic.totalValues,
    }));
    const totalItemsLastMonth = nftsStatistics.map((nftStatistic) => ({
        type: nftStatistic.type,
        ...nftStatistic.totalValuesLastMonth,
    }));
    const timeSeries = nftsStatistics.map((nftStatistic) => ({ type: nftStatistic.type, ...nftStatistic.timeSeries }));
    return (
        <div className={st.container}>
            <h2 className={st.label}>{t('all_time')}</h2>
            <div className={`${st.totals} xmas-bg-dark`}>
                {totalItemsAllTime.map((totalItems) => {
                    const title = t(
                        `animals.${ANIMAL_TYPE_BY_PREFIX[totalItems.type as ANIMAL_PREFIXES].toLowerCase()}s`,
                    );
                    return (
                        <div key={totalItems.type} className="xmas-bg-slight-lighter">
                            <h6 className={st.h6}>{title}</h6>
                            <TotalItem title={t('total_item.rebirths')} value={String(totalItems.rebirthsCount)} />
                            <TotalItem title={t('total_item.hatches')} value={String(totalItems.hatchesCount)} />
                            <TotalItem title={t('total_item.breeding')} value={String(totalItems.breedingCount)} />
                        </div>
                    );
                })}
            </div>

            <h2 className={st.label}>{t('last_month')}</h2>
            <div className={`${st.totals} xmas-bg-dark`}>
                {totalItemsLastMonth.map((totalItems) => {
                    const title = t(
                        `animals.${ANIMAL_TYPE_BY_PREFIX[totalItems.type as ANIMAL_PREFIXES].toLowerCase()}s`,
                    );
                    return (
                        <div key={totalItems.type} className="xmas-bg-slight-lighter">
                            <h6 className={st.h6}>{title}</h6>
                            <TotalItem title={t('total_item.rebirths')} value={String(totalItems.rebirthsCount)} />
                            <TotalItem title={t('total_item.hatches')} value={String(totalItems.hatchesCount)} />
                            <TotalItem title={t('total_item.breeding')} value={String(totalItems.breedingCount)} />
                        </div>
                    );
                })}
            </div>
            <div className={`${st.main} xmas-bg-dark`}>
                <Chart timeSeries={timeSeries} />
            </div>
        </div>
    );
};

export default Statistics;
