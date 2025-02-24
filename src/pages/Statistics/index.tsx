import React, { FC, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';

import st from './Statistics.module.scss';
import Header from './components/Header';
import TotalItem from './components/MarketplaceStatistics/TotalItem';
import useEggsData from './hooks/useEggsData';

// Import all statistics components
import Statistics from './components/Statistics';
import MarketplaceStatistics from './components/MarketplaceStatistics';
import BurnedEggsStatistics from './components/BurnedEggsStatistics';
import HuntStatistics from './components/HuntStatistics';
import DuckWarsStatistics from './components/DuckWarsStatistics';
import FarmStatistics from './components/FarmStatsistics';
import CraftStatistics from './components/CraftStatistics';
import WalletsStatistics from './components/WalletsStatistics';
import DappsList from './components/DappsList';
import StakedStatistics from './components/StakedStatistics';
import RankingStatistics from './components/Ranking';
interface IParams {
    option: string;
}

const statisticsTabs = [
    { key: 'NFT', label: 'NFT', component: Statistics },
    { key: 'MARKETPLACE', label: 'Marketplace', component: MarketplaceStatistics },
    { key: 'BURNED', label: 'Burned', component: BurnedEggsStatistics },
    { key: 'HUNT', label: 'Hunt', component: HuntStatistics },
    { key: 'DUCK_WARS', label: 'Wars', component: DuckWarsStatistics },
    { key: 'FARM', label: 'Farms', component: FarmStatistics },
    { key: 'CRAFT', label: 'Item Crafting', component: CraftStatistics },
    { key: 'WALLETS', label: 'Wallets', component: WalletsStatistics },
    { key: 'DAPPS_LIST', label: 'Dapps', component: DappsList },
    { key: 'RANKING', label: 'Ranking', component: RankingStatistics }, // Add this
    { key: 'STAKED', label: 'Staked', component: StakedStatistics },
];

const Pool: FC = () => {
    const { t } = useTranslation();
    const { option } = useParams<IParams>();
    const [activeTab, setActiveTab] = useState(option || 'NFT');
    const { data: eggsData } = useEggsData();

    useEffect(() => {
        if (option) {
            setActiveTab(option);
        }
    }, [option]);

    const ActiveComponent = statisticsTabs.find((tab) => tab.key === activeTab)?.component || (() => null);

    return (
        <div className={st.pool}>
            <Header />
            <div className={st.containerCent}>
                <h2 className={st.label}>{t('statistics.total_item.circulating_eggs')}</h2>
                <div className={st.totalsCent}>
                    <TotalItem
                        title={t('statistics.total_item.total_circulating_eggs')}
                        value={String(eggsData ? eggsData.totalCirculatingEggs.toFixed(4) : 0)}
                    />
                    <TotalItem
                        title={t('statistics.total_item.max_eggs_supply')}
                        value={String(eggsData?.maxEggsSupply.toFixed(4) || 600_000)}
                    />
                </div>
            </div>

            <nav className={st.customNav}>
                {statisticsTabs.map((tab) => (
                    <div
                        key={tab.key}
                        className={activeTab === tab.key ? st.customNavItemSelected : st.customNavItem}
                        onClick={() => setActiveTab(tab.key)}
                    >
                        {tab.label}
                    </div>
                ))}
            </nav>

            <div className={st.contentInfo}>
                <ActiveComponent />
            </div>
        </div>
    );
};

export default Pool;
