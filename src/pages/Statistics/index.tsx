import { FC, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { Nav, NavItem } from 'reactstrap';

import st from './Statistics.module.scss';
import BurnedEggsStatistics from './components/BurnedEggsStatistics';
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
import RankingStatistics from './components/Ranking';
import { useNavigate } from 'react-router-dom';
import StakedStatistics from './components/StakedStatistics';
import InteractionsStatistics from './components/InteractionsStatistics';
import NftsCreationsStatistics from './components/NftsCreationsStatistics';

interface IParams {
    option: string;
    id?: string;
    [key: string]: string | undefined;
}

const statisticsTabs = [
    { key: 'nft', component: Statistics },
    { key: 'marketplace', component: MarketplaceStatistics },
    { key: 'burned', component: BurnedEggsStatistics },
    { key: 'hunt', component: HuntStatistics },
    { key: 'farm', component: FarmStatistics },
    { key: 'craft', component: CraftStatistics },
    { key: 'wallets', component: WalletsStatistics },
    { key: 'dapps_list', component: DappsList },
    { key: 'ranking', component: RankingStatistics },
    { key: 'staked', component: StakedStatistics },
    { key: 'nfts_creation', component: NftsCreationsStatistics },
    { key: 'interactions', component: InteractionsStatistics },
];

const Pool: FC = () => {
    const { t } = useTranslation('StatisticsPage');
    const { option } = useParams<IParams>();
    const navigate = useNavigate();
    const { data: eggsData } = useEggsData();
    const [activeTab, setActiveTab] = useState(option || 'nft');

    useEffect(() => {
        if (option) {
            setActiveTab(option);
        }
    }, [option]);

    const handleTabChange = (key: string) => {
        setActiveTab(key);
        navigate(`/statistics/${key}`);
    };

    return (
        <div className={st.pool}>
            <Header />
            <div className={st.containerCent}>
                <h2 className={st.label}>{t('total_item.circulating_eggs')}</h2>
                <div className={st.totalsCent}>
                    <TotalItem
                        title={t('total_item.total_circulating_eggs')}
                        value={String(eggsData ? eggsData.totalCirculatingEggs.toFixed(4) : 0)}
                    />
                    <TotalItem
                        title={t('total_item.max_eggs_supply')}
                        value={String(eggsData?.maxEggsSupply.toFixed(4) || 600_000)}
                    />
                </div>
            </div>

            <Nav tabs className={`${st.customNav} extreame-light-bg-xmas`}>
                {statisticsTabs.map(({ key }) => (
                    <NavItem
                        key={key}
                        className={
                            activeTab === key
                                ? `${st.customNavItemSelected} xmas-bg-light`
                                : `${st.customNavItem} xmas-bg-dark`
                        }
                        color="default"
                        onClick={() => handleTabChange(key)}
                        disabled={false}
                    >
                        {t(`title.${key}`)}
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
