import { FC } from 'react';

import st from './Chart.module.css';

const Chart: FC = () => (
    <div>
        <div className={st.comingSoonContainer}>
            <div className={st.comingSoon}>Coming Soon</div>
        </div>
        <div className={st.statistics} />
    </div>
);

export default Chart;
