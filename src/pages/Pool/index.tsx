import { FC } from 'react';

import Header from './components/Header';
import Statistics from './components/Statistics';
import st from './Pool.module.css';
import BuyWithCryptoProvider from './provider';

const Pool: FC = () => (
    <BuyWithCryptoProvider>
        <div className={st.pool}>
            <Header />
            <Statistics />
        </div>
    </BuyWithCryptoProvider>
);

export default Pool;
