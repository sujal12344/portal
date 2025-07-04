import { FC } from 'react';
import { generatePath } from 'react-router';

import ROUTES from '$/constants/routes';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';
import useAuth from '$/hooks/useAuth';
import useWindowSize from '$/hooks/useWindowSize';

import MetaVerseBtn from '../MetaVerseBtn';
import st from './SidebarNav.module.scss';
import SidebarNavItem from './SidebarNavItem';
import icoBreeding from './img/breeding.svg';
import icoBuyEgg from './img/buy-egg.svg';
import icoCollectiveFarms from './img/collective-farms.svg';
import icoBridge from './img/bridge.png';
import icoGuide from './img/guide.svg';
import icoIncubator from './img/incubator.svg';
import icoMarketplace from './img/marketplace.svg';
import icoMyBids from './img/my-bids.png';
import icoPool from './img/pool.svg';
import icoPortfolio from './img/portfolio-logo.svg';
import icoRentalplace from './img/rentalplace.svg';
import icoStore from './img/store.png';
import IcoCrafting from './img/crafting-page.svg';

interface IProps {
    className?: string;
}

const SidebarNav: FC<IProps> = ({ className }) => {
    const { isAuth, userAddress } = useAuth();
    const { isTablet } = useWindowSize();
    const isPoolEnabled = useFeatureFlag('POOL_ENABLED');

    return (
        <nav className={className}>
            {isAuth && (
                <SidebarNavItem
                    path={generatePath(ROUTES.NEW_FARM, { address: userAddress, tab: 'all', page: '1' })}
                    textKey="sidebar.nav.portfolio"
                    icon={icoPortfolio}
                    internal
                />
            )}
            <SidebarNavItem path={ROUTES.MARKETPLACE_OFFERS} textKey="sidebar.nav.marketplace" icon={icoMarketplace} />
            {
                <SidebarNavItem
                    path={ROUTES.MARKETPLACE_RENT}
                    textKey="sidebar.nav.marketplace_rent"
                    icon={icoRentalplace}
                    imageClassName={st.rentalplaceImage}
                />
            }
            {isAuth && <SidebarNavItem path={ROUTES.MARKETPLACE_BIDS} textKey="sidebar.nav.my_bids" icon={icoMyBids} />}
            {isAuth && (
                <SidebarNavItem
                    path={ROUTES.MARKETPLACE_OFFERS_STORE}
                    textKey="sidebar.nav.store"
                    icon={icoStore}
                    internal
                />
            )}
            <SidebarNavItem path={ROUTES.HATCH_DUCK} textKey="sidebar.nav.hatch_duck" icon={icoIncubator} />
            {isAuth && <SidebarNavItem path={ROUTES.BREEDING} textKey="sidebar.nav.breeding" icon={icoBreeding} />}
            <SidebarNavItem
                path={ROUTES.ITEM_CRAFTING}
                textKey="header.item_crafting"
                icon={IcoCrafting}
                imageClassName={st.craftingIcon}
            />
            {isPoolEnabled && <SidebarNavItem path={ROUTES.POOL} textKey="sidebar.nav.pool" icon={icoPool} />}

            {/*commented because this seems not used for months, but not sure it we really need delete it.
             {isStatisticsEnabled && (  
                <SidebarNavItem path={ROUTES.STATISTICS} textKey="sidebar.nav.statistics" icon={icoPool} isBeta />
            )} */}
            <SidebarNavItem
                path={ROUTES.COLLECTIVE_FARMS}
                textKey="header.collective_farms"
                icon={icoCollectiveFarms}
            />
            <SidebarNavItem path={ROUTES.GUIDE} textKey="sidebar.nav.guide" icon={icoGuide} />
            <SidebarNavItem path={ROUTES.BUY_EGG} textKey="sidebar.nav.buy_egg" icon={icoBuyEgg} />
            <SidebarNavItem
                path={ROUTES.BRIDGE}
                textKey="header.bridge"
                icon={icoBridge}
                imageClassName={st.bridge}
                isNew
            />
            {!isTablet && <MetaVerseBtn />}
        </nav>
    );
};

export default SidebarNav;
