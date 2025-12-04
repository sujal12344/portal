import { FC } from 'react';
import { useTranslation, Trans } from 'react-i18next';

import useCraftData from '../../hooks/useCraftData';

import TotalItem from '../TotalItem';
import st from '../../Statistics.module.scss';

const CraftStatistics: FC = () => {
    const { t } = useTranslation('StatisticsPage');
    const { data: craftData } = useCraftData();

    if (!craftData) return null;

    return (
        <div className={st.container}>
            <h2 className={st.label}>{t('all_time')}</h2>
            <div>
                <div className={`${st.totals} xmas-bg-dark`}>
                    <TotalItem title={t('craft.total_crafted')} value={String(craftData.allTime.totalCrafted)} />
                    <TotalItem title={t('craft.total_burned')} value={String(craftData.allTime.totalBurned)} />
                </div>
                <h6 className={st.h6}>{t('craft.items_crafted')}</h6>
                <div className={`${st.totals} xmas-bg-dark`}>
                    {Object.entries(craftData.allTime.createdItems).map(([key, value]) => (
                        <TotalItem
                            key={key}
                            title={
                                <Trans ns="ArtefactsTypes" i18nKey={`${key.replace('-', '_').toLowerCase()}.title`} />
                            }
                            value={String(value)}
                        />
                    ))}
                </div>
                <h6 className={st.h6}>{t('craft.items_burned')}</h6>
                <div className={`${st.totals} xmas-bg-dark`}>
                    {Object.entries(craftData.allTime.burnedItems).map(([key, value]) => (
                        <TotalItem
                            key={key}
                            title={
                                key.includes('BABY-') ? (
                                    'Baby Duck'
                                ) : (
                                    <Trans
                                        ns="ArtefactsTypes"
                                        i18nKey={`${key.replace('-', '_').toLowerCase()}.title`}
                                    />
                                )
                            }
                            value={String(value)}
                        />
                    ))}
                </div>
            </div>
            <h2 className={st.label}>{t('last_month')}</h2>
            <div>
                <div className={`${st.totals} xmas-bg-dark`}>
                    <TotalItem title={t('craft.last_month_crafted')} value={String(craftData.lastMonth.totalCrafted)} />
                    <TotalItem title={t('craft.last_month_burned')} value={String(craftData.lastMonth.totalBurned)} />
                </div>
                {Object.entries(craftData.lastMonth.createdItems).length > 0 && (
                    <>
                        <h6 className={st.h6}>{t('craft.items_crafted')}</h6>
                        <div className={`${st.totals} xmas-bg-dark`}>
                            {Object.entries(craftData.lastMonth.createdItems).map(([key, value]) => (
                                <TotalItem
                                    key={key}
                                    title={
                                        <Trans
                                            ns="ArtefactsTypes"
                                            i18nKey={`${key.replace('-', '_').toLowerCase()}.title`}
                                        />
                                    }
                                    value={String(value)}
                                />
                            ))}
                        </div>
                    </>
                )}
                {Object.entries(craftData.lastMonth.burnedItems).length > 0 && (
                    <>
                        <h6 className={st.h6}>{t('craft.items_burned')}</h6>
                        <div className={`${st.totals} xmas-bg-dark`}>
                            {Object.entries(craftData.lastMonth.burnedItems).map(([key, value]) => (
                                <TotalItem
                                    key={key}
                                    title={
                                        key.includes('BABY-') ? (
                                            'Baby Duck'
                                        ) : (
                                            <Trans
                                                ns="ArtefactsTypes"
                                                i18nKey={`${key.replace('-', '_').toLowerCase()}.title`}
                                            />
                                        )
                                    }
                                    value={String(value)}
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>
            <h2 className={st.label}>{t('last_24_hours')}</h2>
            <div>
                <div className={`${st.totals} xmas-bg-dark`}>
                    <TotalItem title={t('craft.last_24_crafted')} value={String(craftData.today.totalCrafted)} />
                    <TotalItem title={t('craft.last_24_burned')} value={String(craftData.today.totalBurned)} />
                </div>
                {Object.values(craftData.today.createdItems).length > 0 && (
                    <>
                        <h6 className={st.h6}>{t('craft.items_crafted')}</h6>
                        <div className={`${st.totals} xmas-bg-dark`}>
                            {Object.entries(craftData.today.createdItems).map(([key, value]) => (
                                <TotalItem
                                    key={key}
                                    title={
                                        <Trans
                                            ns="ArtefactsTypes"
                                            i18nKey={`${key.replace('-', '_').toLowerCase()}.title`}
                                        />
                                    }
                                    value={String(value)}
                                />
                            ))}
                        </div>
                    </>
                )}
                {Object.values(craftData.today.burnedItems).length > 0 && (
                    <>
                        <h6 className={st.h6}>{t('craft.items_burned')}</h6>
                        <div className={`${st.totals} xmas-bg-dark`}>
                            {Object.entries(craftData.today.burnedItems).map(([key, value]) => (
                                <TotalItem
                                    key={key}
                                    title={
                                        key.includes('BABY-') ? (
                                            'Baby Duck'
                                        ) : (
                                            <Trans
                                                ns="ArtefactsTypes"
                                                i18nKey={`${key.replace('-', '_').toLowerCase()}.title`}
                                            />
                                        )
                                    }
                                    value={String(value)}
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>
            <div>{/* <Chart/> */}</div>
        </div>
    );
};

export default CraftStatistics;
