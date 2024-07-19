import React, { FC } from 'react';
import { generatePath } from 'react-router';

import ROUTES from '$/constants/routes';
import useWindowSize from '$/hooks/useWindowSize';
import useAuth from '$/hooks/useAuth';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';

import SidebarNavItem from './SidebarNavItem';
import MetaVerseBtn from '../MetaVerseBtn';
import icoPortfolio from './img/portfolio.svg';
import icoMarketplace from './img/marketplace.svg';
import icoRentalplace from './img/rentalplace.svg';
import icoPool from './img/pool.svg';
import icoMyBids from './img/my-bids.png';
import icoIncubator from './img/incubator.svg';
import icoBreeding from './img/breeding.svg';
import icoCollectiveFarms from './img/collective-farms.svg';
import icoGuide from './img/guide.svg';
import icoBuyEgg from './img/buy-egg.svg';
import icoFarmTurtle from './img/turtle-farm.svg';
import icoStore from './img/store.png';
/* import icoHatchTurtle from './img/turtle-hatching.svg';
import icoTurtleBreeding from './img/turtle-breeding.svg'; */
import st from './SidebarNav.module.scss';

interface IProps {
    className?: string;
}

const SidebarNav: FC<IProps> = ({ className }) => {
    const { isAuth, userAddress } = useAuth();
    const { isTablet } = useWindowSize();
    const isRentEnabled = useFeatureFlag('RENT_ENABLED');
    const isPoolEnabled = useFeatureFlag('POOL_ENABLED');
    const isStatisticsEnabled = useFeatureFlag('STATISTICS_ENABLED');

    return (
        <nav className={className}>
            {isAuth && (
                <SidebarNavItem
                    path={generatePath(ROUTES.FARM, { address: userAddress, tab: 'all' })}
                    textKey="sidebar.nav.portfolio"
                    icon={icoPortfolio}
                    internal
                />
            )}
            {isAuth && (
                <SidebarNavItem
                    path={generatePath(ROUTES.FARM, { address: userAddress, tab: 'turtles' })}
                    textKey="sidebar.nav.turtle_farm"
                    icon={icoFarmTurtle}
                    internal
                />
            )}
            <SidebarNavItem path={ROUTES.MARKETPLACE_OFFERS} textKey="sidebar.nav.marketplace" icon={icoMarketplace} />
            {isRentEnabled && (
                <SidebarNavItem
                    path={ROUTES.MARKETPLACE_RENT}
                    textKey="sidebar.nav.marketplace_rent"
                    icon={icoRentalplace}
                    imageClassName={st.rentalplaceImage}
                />
            )}
            {isAuth && <SidebarNavItem path={ROUTES.MARKETPLACE_BIDS} textKey="sidebar.nav.my_bids" icon={icoMyBids} />}
            {isAuth && (
                <SidebarNavItem
                    path={ROUTES.MARKETPLACE_OFFERS_STORE}
                    textKey="sidebar.nav.store"
                    icon={icoStore}
                    internal
                />
            )}
            <SidebarNavItem path={ROUTES.HATCH_DUCK} textKey="sidebar.nav.hatch_duck" icon={icoIncubator} isNew />
            {isAuth && (
                <SidebarNavItem path={ROUTES.BREEDING} textKey="sidebar.nav.breeding" icon={icoBreeding} isNew />
            )}
            {isPoolEnabled && <SidebarNavItem path={ROUTES.POOL} textKey="sidebar.nav.pool" icon={icoPool} />}
            {isStatisticsEnabled && (
                <SidebarNavItem path={ROUTES.STATISTICS} textKey="sidebar.nav.statistics" icon={icoPool} isBeta />
            )}

            {/*             {isTurtleEnabled && (
                <SidebarNavItem path={ROUTES.HATCH_TURTLE} textKey="sidebar.nav.hatch_turtle" icon={icoHatchTurtle} />
            )} */}
            {/*             {isTurtleEnabled && isAuth && (
                <SidebarNavItem
                    imageClassName={st.turtlesBreedingImage}
                    path={ROUTES.TURTLES_BREEDING}
                    textKey="sidebar.nav.turtles_breeding"
                    icon={icoTurtleBreeding}
                />
            )} */}

            {/*             {isCanineEnabled && (
                <SidebarNavItem path={ROUTES.HATCH_CANINE} textKey="sidebar.nav.hatch_canine" icon={icoIncubator} />
            )} */}
            {/*             {isCanineEnabled && isAuth && (
                <SidebarNavItem
                    imageClassName={st.caninesBreedingImage}
                    path={ROUTES.CANINES_BREEDING}
                    textKey="sidebar.nav.canines_breeding"
                    icon={icoBreeding}
                />
            )} */}
            {/* 
            {isFelineEnabled && (
                <SidebarNavItem path={ROUTES.HATCH_FELINE} textKey="sidebar.nav.hatch_feline" icon={icoIncubator} />
            )}

            {isFelineEnabled && isAuth && (
                <SidebarNavItem
                    imageClassName={st.felinesBreedingImage}
                    path={ROUTES.FELINES_BREEDING}
                    textKey="sidebar.nav.felines_breeding"
                    icon={icoBreeding}
                />
            )} */}

            <SidebarNavItem
                path={ROUTES.COLLECTIVE_FARMS}
                textKey="header.collective_farms"
                icon={icoCollectiveFarms}
            />
            <SidebarNavItem path={ROUTES.GUIDE} textKey="sidebar.nav.guide" icon={icoGuide} />
            <SidebarNavItem path={ROUTES.BUY_EGG} textKey="sidebar.nav.buy_egg" icon={icoBuyEgg} />

            {!isTablet && <MetaVerseBtn />}
        </nav>
    );
};

export default SidebarNav;
