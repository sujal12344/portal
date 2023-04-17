import { FC } from 'react';

import Sidebar from './smarties/Sidebar';
import DuckOffers from './smarties/TabOffers/DuckOffers';
import st from './MarketplaceRental.module.scss';

const MarketplaceRental: FC = () => (
    <div className={st.marketplace}>
        <Sidebar />

        <div className={st.content}>
            <DuckOffers />
        </div>
    </div>
);

export default MarketplaceRental;
