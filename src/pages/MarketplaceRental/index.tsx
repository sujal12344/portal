import { FC } from 'react';

import st from './MarketplaceRental.module.scss';
import Sidebar from './smarties/Sidebar';
import DuckOffers from './smarties/TabOffers/DuckOffers';

const MarketplaceRental: FC = () => (
    <div className={st.marketplace}>
        <Sidebar />

        <div className={st.content}>
            <DuckOffers />
        </div>
    </div>
);

export default MarketplaceRental;
