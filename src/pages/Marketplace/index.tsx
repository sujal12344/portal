import { FC } from 'react';

import Sidebar from './smarties/Sidebar';
import TabOffers from './smarties/TabOffers';
import st from './Marketplace.module.scss';

const Marketplace: FC = () => (
    <div className={st.marketplace}>
        <Sidebar />

        <div className={st.content}>
            <TabOffers />
        </div>
    </div>
);

export default Marketplace;
