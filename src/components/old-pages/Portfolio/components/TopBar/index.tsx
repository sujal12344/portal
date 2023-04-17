import { FC } from 'react';

import FarmStats from '../FarmStats';
import UserData from '../UserData';
import st from './TopBar.module.scss';

interface ITopBar {
    loaded: boolean;
    stats: any;
    items: { [index: number]: any[] };
    address: string | null;
}

const TopBar: FC<ITopBar> = ({ address, stats, loaded, items }) => (
    <div className={st.container}>
        <UserData className={st.userData} address={address} />
        <FarmStats className={st.farmStats} stats={stats} loaded={loaded} items={items} />
    </div>
);

export default TopBar;
