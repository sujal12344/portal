import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import useBurnedEggs from '$/hooks/burned-eggs/useBurnedEggs';

import st from './Statistics.module.css';
import TotalItem from '../../../Pool/components/Statistics/TotalItem';

const BurnedEggsStatistics: FC = () => {
    const { t } = useTranslation();
    const { data: burnedEggs = [] } = useBurnedEggs();
    return (
        <div className={st.container}>
            <div className={st.totals}>
                {burnedEggs.map((burnedEgg) => (
                    <div key={`${burnedEgg.key}_${burnedEgg.value}`}>
                        <TotalItem title={t(burnedEgg.key) || burnedEgg.key} value={String(burnedEgg.value)} />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default BurnedEggsStatistics;
