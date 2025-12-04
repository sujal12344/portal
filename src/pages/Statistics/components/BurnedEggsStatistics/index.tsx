import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import useBurnedAmm from '$/hooks/amm/useBurnedAmm';
import { useBurnedEggs } from '$/hooks/burned-eggs/useBurnedEggs';
import st from '../../Statistics.module.scss';
import TotalItem from '../TotalItem';
import BurnedNFTChart from './Chart';

const BurnedEggsStatistics: FC = () => {
    const { t } = useTranslation('StatisticsPage');
    const { data: burnedsAmmPool = [] } = useBurnedAmm();
    const { data: burnedEggs = [] } = useBurnedEggs();
    const values = burnedEggs.map((burnedEgg) => burnedEgg.value);

    const total = Number(values.reduce((acc, value) => acc + value, 0).toFixed(2));
    return (
        <div className={st.container}>
            <BurnedNFTChart />
            <h2 className={st.label}>{t('burned.total_burned_egg')}</h2>
            <div className={`${st.totals} xmas-bg-dark`}>
                <TotalItem title={t('burned.total_burned_eggs')} value={String(total)} />
            </div>
            {burnedEggs && burnedEggs.length > 0 && (
                <>
                    <h2 className={st.label}>{t('burned.eggs_label')}</h2>
                    <div className={`${st.totals} xmas-bg-dark`}>
                        {burnedEggs.map((burnedEgg) => (
                            <div key={`${burnedEgg.key}_${burnedEgg.value}`} className="xmas-bg-slight-lighter">
                                <TotalItem title={t(burnedEgg.key) || burnedEgg.key} value={String(burnedEgg.value)} />
                            </div>
                        ))}
                    </div>
                </>
            )}
            {burnedsAmmPool && burnedsAmmPool.length > 0 && (
                <>
                    <h2 className={st.label}>{t('burned.cf_amm_token_burn')}</h2>
                    <div className={`${st.totals} xmas-bg-dark`}>
                        {burnedsAmmPool.map((burnedAmmPool) => (
                            <div key={`${burnedAmmPool.key}_${burnedAmmPool.value}`} className="xmas-bg-slight-lighter">
                                <TotalItem
                                    title={t(burnedAmmPool.key) || burnedAmmPool.key}
                                    value={String(burnedAmmPool.value)}
                                />
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

export default BurnedEggsStatistics;
