import { FC, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { Nav, NavItem } from 'reactstrap';

import { EGG_DECIMALS } from '$shared/constants';

import st from './Statistics.module.scss';
import BurnedEggsStatistics from './components/BurnedEggsStatistics';
import DuckWarsStatistics from './components/DuckWarsStatistics';
import FarmStatistics from './components/FarmStatsistics';
import Header from './components/Header';
import HuntStatistics from './components/HuntStatistics';
import MarketplaceStatistics from './components/MarketplaceStatistics';
import TotalItem from './components/TotalItem';
import Statistics from './components/Statistics';
import useEggsData from './hooks/useEggsData';
import CraftStatistics from './components/CraftStatistics';
import WalletsStatistics from './components/WalletsStatistics';
import DappsList from './components/DappsList';
import StakedStatistics from './components/StakedStatistics';
import RankingStatistics from './components/Ranking';
import { useHistory } from 'react-router-dom';

interface IParams {
    option: string;
}

const statisticsTabs = [
    { key: 'nft', label: 'NFT', component: Statistics },
    { key: 'marketplace', label: 'Marketplace', component: MarketplaceStatistics },
    { key: 'burned', label: 'Burned', component: BurnedEggsStatistics },
    { key: 'hunt', label: 'Hunt', component: HuntStatistics },
    { key: 'duck_wars', label: 'Wars', component: DuckWarsStatistics },
    { key: 'farm', label: 'Farms', component: FarmStatistics },
    { key: 'craft', label: 'Item Crafting', component: CraftStatistics },
    { key: 'wallets', label: 'Wallets', component: WalletsStatistics },
    { key: 'dapps_list', label: 'Dapps', component: DappsList },
    { key: 'ranking', label: 'Ranking', component: RankingStatistics },
    { key: 'staked', label: 'Staked', component: StakedStatistics },
];

const Pool: FC = () => {
    const { t } = useTranslation();
    const { option } = useParams<IParams>();
    const history = useHistory();
    const { data: eggsData } = useEggsData();
    const [activeTab, setActiveTab] = useState(option || 'nft');

    useEffect(() => {
        if (option) {
            setActiveTab(option);
        }
    }, [option]);

    const handleTabChange = (key: string) => {
        setActiveTab(key);
        history.push(`/statistics/${key}`);
    };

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

            <Nav tabs className={st.customNav} justified>
                {statisticsTabs.map(({ key, label }) => (
                    <NavItem
                        key={key}
                        className={activeTab === key ? st.customNavItemSelected : st.customNavItem}
                        fluid
                        color="default"
                        onClick={() => handleTabChange(key)}
                        disabled={false}
                    >
                        {label}
                    </NavItem>
                ))}
            </Nav>

            <div className={st.contentInfo}>
                {statisticsTabs.map(({ key, component: Component }) => {
                    if (key !== activeTab) return null;

                    return <Component key={key} />;
                })}
            </div>
        </div>
    );
};

export default Pool;
