/* eslint-disable @typescript-eslint/no-explicit-any */
import { FC } from 'react';

import FarmStats from '../FarmStats';
import UserData from '../UserData';
import st from './TopBar.module.scss';

interface ITopBar {
    loaded: boolean;
    stats: any;
    items: { [index: number]: any[] };
    address: string | null;
    activeTab: number;
    updateAnimals: (address: string) => void;
}

const TopBar: FC<ITopBar> = ({ address, stats, loaded, items, activeTab, updateAnimals }) => (
    <div className={st.container}>
        <UserData className={st.userData} address={address} />
        <FarmStats
            className={st.farmStats}
            stats={stats}
            loaded={loaded}
            items={items}
            activeTab={activeTab}
            address={address}
            updateAnimals={updateAnimals}
        />
    </div>
);

export default TopBar;
