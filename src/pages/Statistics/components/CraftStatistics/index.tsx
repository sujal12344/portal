import { useTranslation } from 'react-i18next';
import { FC } from 'react';

import TotalItem from '$/pages/StatisticsStatsDetails/components/TotalItem';

// import Chart from "./Chart";
import useCraftData from '../../hooks/useCraftData';
import st from './CraftStatistics.module.scss';

const CraftStatistics: FC = () => {
    const { t } = useTranslation();
    const { data: craftData } = useCraftData();

    if (!craftData) return null;

    return (
        <div className={st.mainContainer}>
            <h3>{t('statistics.all_time')}</h3>
            <div className={st.dataContainer}>
                <div className={st.totalContainer}>
                    <TotalItem
                        title={t('statistics.craft.total_crafted')}
                        value={String(craftData.allTime.totalCrafted)}
                        className={st.container}
                    />
                    <TotalItem
                        title={t('statistics.craft.total_burned')}
                        value={String(craftData.allTime.totalBurned)}
                        className={st.container}
                    />
                </div>
                <h5>{t('statistics.craft.items_crafted')}</h5>
                <div className={st.nftDataContainer}>
                    {Object.entries(craftData.allTime.createdItems).map(([key, value]) => (
                        <TotalItem
                            key={key}
                            title={t(`artefacts.types.${key.replace('-', '_').toLowerCase()}.title`)}
                            value={String(value)}
                            className={st.container}
                        />
                    ))}
                </div>
                <h5>{t('statistics.craft.items_burned')}</h5>
                <div className={st.nftDataContainer}>
                    {Object.entries(craftData.allTime.burnedItems).map(([key, value]) => (
                        <TotalItem
                            key={key}
                            title={t(`artefacts.types.${key.replace('-', '_').toLowerCase()}.title`)}
                            value={String(value)}
                            className={st.container}
                        />
                    ))}
                </div>
            </div>
            <h4>{t('statistics.last_month')}</h4>
            <div className={st.dataContainer}>
                <div className={st.totalContainer}>
                    <TotalItem
                        title={t('statistics.craft.last_month_crafted')}
                        value={String(craftData.lastMonth.totalCrafted)}
                        className={st.container}
                    />
                    <TotalItem
                        title={t('statistics.craft.last_month_burned')}
                        value={String(craftData.lastMonth.totalBurned)}
                        className={st.container}
                    />
                </div>
                <h5>{t('statistics.craft.items_crafted')}</h5>
                <div className={st.nftDataContainer}>
                    {Object.entries(craftData.lastMonth.createdItems).map(([key, value]) => (
                        <TotalItem
                            key={key}
                            title={t(`artefacts.types.${key.replace('-', '_').toLowerCase()}.title`)}
                            value={String(value)}
                            className={st.container}
                        />
                    ))}
                </div>
                <h5>{t('statistics.craft.items_burned')}</h5>
                <div className={st.nftDataContainer}>
                    {Object.entries(craftData.lastMonth.burnedItems).map(([key, value]) => (
                        <TotalItem
                            key={key}
                            title={t(`artefacts.types.${key.replace('-', '_').toLowerCase()}.title`)}
                            value={String(value)}
                            className={st.container}
                        />
                    ))}
                </div>
            </div>
            <h4>{t('statistics.last_24_hours')}</h4>
            <div className={st.dataContainer}>
                <div className={st.totalContainer}>
                    <TotalItem
                        title={t('statistics.craft.last_month_crafted')}
                        value={String(craftData.today.totalCrafted)}
                        className={st.container}
                    />
                    <TotalItem
                        title={t('statistics.craft.last_month_burned')}
                        value={String(craftData.today.totalBurned)}
                        className={st.container}
                    />
                </div>
                <h5>{t('statistics.craft.items_crafted')}</h5>
                <div className={st.nftDataContainer}>
                    {Object.entries(craftData.today.createdItems).map(([key, value]) => (
                        <TotalItem
                            key={key}
                            title={t(`artefacts.types.${key.replace('-', '_').toLowerCase()}.title`)}
                            value={String(value)}
                            className={st.container}
                        />
                    ))}
                </div>
                <h5>{t('statistics.craft.items_burned')}</h5>
                <div className={st.nftDataContainer}>
                    {Object.entries(craftData.today.burnedItems).map(([key, value]) => (
                        <TotalItem
                            key={key}
                            title={t(`artefacts.types.${key.replace('-', '_').toLowerCase()}.title`)}
                            value={String(value)}
                            className={st.container}
                        />
                    ))}
                </div>
            </div>
            <div>{/* <Chart/> */}</div>
        </div>
    );
};

export default CraftStatistics;
