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
import TotalItem from './components/MarketplaceStatistics/TotalItem';
import Statistics from './components/Statistics';
import useEggsData from './hooks/useEggsData';
import CraftStatistics from './components/CraftStatistics';
import WalletsStatistics from './components/WalletsStatistics';
import DappsList from './components/DappsList';

interface IParams {
    option: string;
}

const Pool: FC = () => {
    const { t } = useTranslation();
    const { option } = useParams<IParams>();
    const [isNftStatisticOpen, setNft] = useState(false);
    const [isMarketplaceStatisticOpen, setMarketplace] = useState(false);
    const [isBurnedEggsStatisticOpen, setBurnedEggs] = useState(false);
    const [isHuntStatisticOpen, setHunt] = useState(false);
    const [isDuckWarsOpen, setDuckWars] = useState(false);
    const [isFarmOpen, setFarm] = useState(false);
    const [isCraftOpen, setCraft] = useState(false);
    const [isWalletsOpen, setWalletsOpen] = useState(false);
    const [isDappsListOpen, setDappsListOpen] = useState(false);
    const { data: eggsData } = useEggsData();

    const relationOpen = useMemo(
        () => ({
            NFT: (value: boolean) => setNft(value),
            MARKETPLACE: (value: boolean) => setMarketplace(value),
            BURNED: (value: boolean) => setBurnedEggs(value),
            HUNT: (value: boolean) => setHunt(value),
            DUCK_WARS: (value: boolean) => setDuckWars(value),
            FARM: (value: boolean) => setFarm(value),
            CRAFT: (value: boolean) => setCraft(value),
            WALLETS: (value: boolean) => setWalletsOpen(value),
            DAPPS_LIST: (value: boolean) => setDappsListOpen(value),
        }),
        [],
    );

    useEffect(() => {
        if (option) {
            relationOpen[option](true);
        }
    }, [option, relationOpen]);
    const openOneCloseOthers = (keyName: string) => {
        for (const key of Object.keys(relationOpen)) {
            if (key === keyName) relationOpen[key](true);
            else relationOpen[key](false);
        }
    };

    return (
        <div className={st.pool}>
            <Header />
            <div className={st.containerCent}>
                <h2 className={st.label}>{t('statistics.total_item.circulating_eggs')}</h2>
                <div className={st.totalsCent}>
                    <TotalItem
                        title={t('statistics.total_item.total_circulating_eggs')}
                        value={String(eggsData ? (eggsData.totalCirculatingEggs / EGG_DECIMALS).toFixed(4) : 0)}
                    />
                    <TotalItem
                        title={t('statistics.total_item.max_eggs_supply')}
                        value={String(eggsData?.maxEggsSupply || 600_000)}
                    />
                </div>
            </div>

            <Nav tabs className={st.customNav} justified>
                <NavItem
                    className={isNftStatisticOpen ? st.customNavItemSelected : st.customNavItem}
                    fluid
                    color="default"
                    onClick={() => openOneCloseOthers('NFT')}
                    disabled={false}
                >
                    Nft
                </NavItem>
                <NavItem
                    className={isMarketplaceStatisticOpen ? st.customNavItemSelected : st.customNavItem}
                    fluid
                    color="default"
                    onClick={() => openOneCloseOthers('MARKETPLACE')}
                    disabled={false}
                >
                    Marketplace
                </NavItem>
                <NavItem
                    className={isBurnedEggsStatisticOpen ? st.customNavItemSelected : st.customNavItem}
                    fluid
                    color="default"
                    onClick={() => openOneCloseOthers('BURNED')}
                    disabled={false}
                >
                    Burned
                </NavItem>
                <NavItem
                    className={isHuntStatisticOpen ? st.customNavItemSelected : st.customNavItem}
                    fluid
                    color="default"
                    onClick={() => openOneCloseOthers('HUNT')}
                    disabled={false}
                >
                    Hunt
                </NavItem>
                <NavItem
                    className={isDuckWarsOpen ? st.customNavItemSelected : st.customNavItem}
                    fluid
                    color="default"
                    onClick={() => openOneCloseOthers('DUCK_WARS')}
                    disabled={false}
                >
                    Wars
                </NavItem>
                <NavItem
                    className={isFarmOpen ? st.customNavItemSelected : st.customNavItemLast}
                    fluid
                    color="default"
                    onClick={() => openOneCloseOthers('FARM')}
                    disabled={false}
                >
                    Farms
                </NavItem>
                <NavItem
                    className={isCraftOpen ? st.customNavItemSelected : st.customNavItemLast}
                    fluid
                    color="default"
                    onClick={() => openOneCloseOthers('CRAFT')}
                    disabled={false}
                >
                    Item Crafting
                </NavItem>
                <NavItem
                    className={isWalletsOpen ? st.customNavItemSelected : st.customNavItemLast}
                    fluid
                    color="default"
                    onClick={() => openOneCloseOthers('WALLETS')}
                    disabled={false}
                >
                    Wallets
                </NavItem>
                <NavItem
                    className={isDappsListOpen ? st.customNavItemSelected : st.customNavItemLast}
                    fluid
                    color="default"
                    onClick={() => openOneCloseOthers('DAPPS_LIST')}
                    disabled={false}
                >
                    Dapps
                </NavItem>
            </Nav>
            <div className={st.contentInfo}>
                {isNftStatisticOpen ? <Statistics /> : <div />}
                {isMarketplaceStatisticOpen ? <MarketplaceStatistics /> : <div />}
                {isBurnedEggsStatisticOpen ? <BurnedEggsStatistics /> : <div />}
                {isHuntStatisticOpen ? <HuntStatistics /> : <div />}
                {isDuckWarsOpen ? <DuckWarsStatistics /> : <div />}
                {isFarmOpen ? <FarmStatistics /> : <div />}
                {isCraftOpen ? <CraftStatistics /> : <div />}
                {isWalletsOpen ? <WalletsStatistics /> : <div />}
                {isDappsListOpen ? <DappsList /> : <div />}
            </div>
        </div>
    );
};

export default Pool;
