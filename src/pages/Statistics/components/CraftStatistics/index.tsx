import { useTranslation } from 'react-i18next';
import { FC } from 'react';

import TotalItem from '../TotalItem';

import useCraftData from '../../hooks/useCraftData';
import st from './CraftStatistics.module.scss';

const CraftStatistics: FC = () => {
    const { t } = useTranslation();
    const { data: craftData } = useCraftData();

    if (!craftData) return null;

    return (
        <div className={st.mainContainer}>
            <h3 className={st.label}>{t('statistics.all_time')}</h3>
            <div className={st.dataContainer}>
                <div className={st.totalContainer}>
                    <TotalItem
                        title={t('statistics.craft.total_crafted')}
                        value={String(craftData.allTime.totalCrafted)}
                    />
                    <TotalItem
                        title={t('statistics.craft.total_burned')}
                        value={String(craftData.allTime.totalBurned)}
                    />
                </div>
                <h5 className={st.label}>{t('statistics.craft.items_crafted')}</h5>
                <div className={st.nftDataContainer}>
                    {Object.entries(craftData.allTime.createdItems).map(([key, value]) => (
                        <TotalItem
                            key={key}
                            title={t(`artefacts.types.${key.replace('-', '_').toLowerCase()}.title`)}
                            value={String(value)}
                        />
                    ))}
                </div>
                <h5 className={st.label}>{t('statistics.craft.items_burned')}</h5>
                <div className={st.nftDataContainer}>
                    {Object.entries(craftData.allTime.burnedItems).map(([key, value]) => (
                        <TotalItem
                            key={key}
                            title={
                                key.includes('BABY-')
                                    ? 'Baby Duck'
                                    : t(`artefacts.types.${key.replace('-', '_').toLowerCase()}.title`)
                            }
                            value={String(value)}
                        />
                    ))}
                </div>
            </div>
            <h3 className={st.label}>{t('statistics.last_month')}</h3>
            <div className={st.dataContainer}>
                <div className={st.totalContainer}>
                    <TotalItem
                        title={t('statistics.craft.last_month_crafted')}
                        value={String(craftData.lastMonth.totalCrafted)}
                    />
                    <TotalItem
                        title={t('statistics.craft.last_month_burned')}
                        value={String(craftData.lastMonth.totalBurned)}
                    />
                </div>
                <h5 className={st.label}>{t('statistics.craft.items_crafted')}</h5>
                <div className={st.nftDataContainer}>
                    {Object.entries(craftData.lastMonth.createdItems).map(([key, value]) => (
                        <TotalItem
                            key={key}
                            title={t(`artefacts.types.${key.replace('-', '_').toLowerCase()}.title`)}
                            value={String(value)}
                        />
                    ))}
                </div>
                <h5 className={st.label}>{t('statistics.craft.items_burned')}</h5>
                <div className={st.nftDataContainer}>
                    {Object.entries(craftData.lastMonth.burnedItems).map(([key, value]) => (
                        <TotalItem
                            key={key}
                            title={
                                key.includes('BABY-')
                                    ? 'Baby Duck'
                                    : t(`artefacts.types.${key.replace('-', '_').toLowerCase()}.title`)
                            }
                            value={String(value)}
                        />
                    ))}
                </div>
            </div>
            <h3 className={st.label}>{t('statistics.last_24_hours')}</h3>
            <div className={st.dataContainer}>
                <div className={st.totalContainer}>
                    <TotalItem
                        title={t('statistics.craft.last_24_crafted')}
                        value={String(craftData.today.totalCrafted)}
                    />
                    <TotalItem
                        title={t('statistics.craft.last_24_burned')}
                        value={String(craftData.today.totalBurned)}
                    />
                </div>
                <h5 className={st.label}>
                    {Object.values(craftData.today.createdItems).length > 0 && t('statistics.craft.items_crafted')}
                </h5>
                <div className={st.nftDataContainer}>
                    {Object.entries(craftData.today.createdItems).map(([key, value]) => (
                        <TotalItem
                            key={key}
                            title={t(`artefacts.types.${key.replace('-', '_').toLowerCase()}.title`)}
                            value={String(value)}
                        />
                    ))}
                </div>
                <h5 className={st.label}>
                    {Object.values(craftData.today.burnedItems).length > 0 && t('statistics.craft.items_burned')}
                </h5>
                <div className={st.nftDataContainer}>
                    {Object.entries(craftData.today.burnedItems).map(([key, value]) => (
                        <TotalItem
                            key={key}
                            title={
                                key.includes('BABY-')
                                    ? 'Baby Duck'
                                    : t(`artefacts.types.${key.replace('-', '_').toLowerCase()}.title`)
                            }
                            value={String(value)}
                        />
                    ))}
                </div>
            </div>
            <div>{/* <Chart/> */}</div>
        </div>
    );
};

export default CraftStatistics;
