import { FC, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { Nav, NavItem } from 'reactstrap';

import useAssetsRichlist from '$/hooks/richlist/useAssetQuantity';
import useMaxEggsSupply from '$/hooks/richlist/useMaxEggsSupply';

import Header from './components/Header';
import Statistics from './components/Statistics';
import MarketplaceStatistics from './components/MarketplaceStatistics';
import BurnedEggsStatistics from './components/BurnedEggsStatistics';
import st from './Statistics.module.css';
import TotalItem from './components/MarketplaceStatistics/TotalItem';
import HuntStatistics from './components/HuntStatistics';
import DuckWarsStatistics from './components/DuckWarsStatistics';
import FarmStatistics from './components/FarmStatsistics';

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
    const { data: totalEggsValue = 0 } = useAssetsRichlist();
    const { data: maxEggsSupply = 0 } = useMaxEggsSupply();
    const relationOpen = useMemo(
        () => ({
            NFT: (value: boolean) => setNft(value),
            MARKETPLACE: (value: boolean) => setMarketplace(value),
            BURNED: (value: boolean) => setBurnedEggs(value),
            HUNT: (value: boolean) => setHunt(value),
            DUCK_WARS: (value: boolean) => setDuckWars(value),
            FARM: (value: boolean) => setFarm(value),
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
                        value={String(totalEggsValue)}
                    />
                    <TotalItem title={t('statistics.total_item.max_eggs_supply')} value={String(maxEggsSupply)} />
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
            </Nav>
            <div className={st.contentInfo}>
                {isNftStatisticOpen ? <Statistics /> : <div />}
                {isMarketplaceStatisticOpen ? <MarketplaceStatistics /> : <div />}
                {isBurnedEggsStatisticOpen ? <BurnedEggsStatistics /> : <div />}
                {isHuntStatisticOpen ? <HuntStatistics /> : <div />}
                {isDuckWarsOpen ? <DuckWarsStatistics /> : <div />}
                {isFarmOpen ? <FarmStatistics /> : <div />}
            </div>

        </div>
    );
};

export default Pool;
