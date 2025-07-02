import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import useBurnedAmm from '$/hooks/amm/useBurnedAmm';
import { useBurnedEggs } from '$/hooks/burned-eggs/useBurnedEggs';
import BurnedNFTChart from './Chart';
import st from '../../Statistics.module.scss';
import TotalItem from '../TotalItem';

const BurnedEggsStatistics: FC = () => {
    const { t } = useTranslation('StatisticsPage');
    const { data: burnedsAmmPool = [] } = useBurnedAmm();
    const { data: burnedEggs = [] } = useBurnedEggs();
    const values = burnedEggs.map((burnedEgg) => burnedEgg.value);

    const total = Number(values.reduce((acc, value) => acc + value, 0).toFixed(2));
    return (
        <div className={st.container}>
            <BurnedNFTChart />
            <h2 className={st.label}>Total Burned Egg</h2>
            <div className={st.totals}>
                <TotalItem title="Total Burned Eggs" value={String(total)} />
            </div>
            <h2 className={st.label}>Eggs</h2>
            <div className={st.totals}>
                {burnedEggs.map((burnedEgg) => (
                    <div key={`${burnedEgg.key}_${burnedEgg.value}`}>
                        <TotalItem title={t(burnedEgg.key) || burnedEgg.key} value={String(burnedEgg.value)} />
                    </div>
                ))}
            </div>
            <h2 className={st.label}>CF Amm Token Burn</h2>
            <div className={st.totals}>
                {burnedsAmmPool.map((burnedAmmPool) => (
                    <div key={`${burnedAmmPool.key}_${burnedAmmPool.value}`}>
                        <TotalItem
                            title={t(burnedAmmPool.key) || burnedAmmPool.key}
                            value={String(burnedAmmPool.value)}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default BurnedEggsStatistics;
