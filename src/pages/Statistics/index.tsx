import { FC } from 'react';

import Header from './components/Header';
import Statistics from './components/Statistics';
import st from './Statistics.module.css';

const Pool: FC = () => (
    <div className={st.pool}>
        <Header />
        <Statistics />
    </div>
);

export default Pool;
