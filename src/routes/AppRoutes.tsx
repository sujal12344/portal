import React, { lazy, Suspense } from 'react';
import { Redirect, Route, Switch } from 'react-router-dom';

import { AnimalType } from '$shared/types/animals';

import ROUTES from '$/constants/routes';
import Base from '$/components/layout/Base';
import PageLoader from '$/components/common/PageLoader';
import { ONBOARDING } from '$/browser/localStorage';
import useLocalStorage from '$/hooks/local-storage';
import StatisticsStatsDetails from '$/pages/StatisticsStatsDetails';
import StatsPlayerDetails from '$/pages/StatsPlayersDetails';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';

const Guide = lazy(() => import('../pages/GuidePage'));
const Lottery = lazy(() => import('../pages/LotteryPage'));
const Onboarding = lazy(() => import('../pages/OnboardingPage'));
const SwapPage = lazy(() => import('../pages/SwapPage'));
const PlayAndEarnModal = lazy(() => import('../pages/PlayAndEarnPage'));
const Portfolio = lazy(() => import('../components/old-pages/Portfolio/Portfolio'));
const DuckPage = lazy(() => import('../pages/DuckPage'));
const TurtlePage = lazy(() => import('../pages/TurtlePage'));
const AnimalPage = lazy(() => import('../pages/AnimalPage'));
const DucklingPage = lazy(() => import('../pages/DucklingPage'));
const BreedingPage = lazy(() => import('../pages/AnimalBreedingPage'));
const CollectiveFarms = lazy(() => import('../pages/CollectiveFarmsPage'));
const Marketplace = lazy(() => import('$/pages/Marketplace'));
const MarketplaceRental = lazy(() => import('$/pages/MarketplaceRental'));
const Pool = lazy(() => import('$/pages/Pool'));
const MyBidsPage = lazy(() => import('$/pages/MyBidsPage'));
const HatchDuck = lazy(() => import('../pages/HatchDuckPage'));
const HatchTurtle = lazy(() => import('../pages/HatchTurtlePage'));
const HatchCanine = lazy(() => import('../pages/HatchCaninePage'));
const HatchFeline = lazy(() => import('../pages/HatchFelinePage'));
const Settings = lazy(() => import('../pages/SettingsPage'));
const Referrals = lazy(() => import('../pages/ReferralsPage'));
const Rebirth = lazy(() => import('../pages/RebirthPage/Rebirth'));
const ShakeIt = lazy(() => import('../pages/ShakeItPage/ShakeItPage'));
const ArtefactPage = lazy(() => import('../pages/ArtefactPage'));
const PetePage = lazy(() => import('../pages/PetePage'));
const Balance = lazy(() => import('../pages/BalancePage'));
const History = lazy(() => import('../pages/HistoryPage'));
const WarsPage = lazy(() => import('../components/old-pages/Wars'));
const WelcomePage = lazy(() => import('../pages/WelcomePage'));
const ChooseCollectiveFarmPage = lazy(
    () => import('../components/old-pages/Wars2/ChooseCollectiveFarm/ChooseCollectiveFarm'),
);
const ChooseDuckPage = lazy(() => import('../components/old-pages/Wars2/ChooseDuck/ChooseDuck'));
const LostPage = lazy(() => import('../components/old-pages/Wars2/Lost/Lost'));
const NoWinnersPage = lazy(() => import('../components/old-pages/Wars2/NoWinners/NoWinners'));
const BuyEgg = lazy(() => import('../pages/BuyEggPage'));
const AdminBabyDuckCleanPage = lazy(() => import('../pages/AdminBabyDuckCleanPage'));
const AdminWarsBanPage = lazy(() => import('../pages/AdminWarsBanPage'));
const AdminWarsMatchesPage = lazy(() => import('../pages/AdminWarsMatchesPage'));
const AdminWarsRoundsPage = lazy(() => import('../pages/AdminWarsRoundsPage'));
const AdminHuntCaughtEggsPage = lazy(() => import('../pages/AdminHuntCaughtEggsPage'));
const AdminHuntDeletedEggsPage = lazy(() => import('../pages/AdminHuntDeletedEggsPage'));
const AdminHuntDashboardPage = lazy(() => import('../pages/AdminHuntDashboardPage'));
const AdminHuntNotPaidUsersPage = lazy(() => import('../pages/AdminHuntNotPaidUsersPage'));
const AdminHuntEggsCalendarPage = lazy(() => import('../pages/AdminHuntEggsCalendarPage'));
const AdminHuntPlayerPage = lazy(() => import('../pages/AdminHuntPlayerPage'));
const Statistics = lazy(() => import('../pages/Statistics'));
const Calculator = lazy(() => import('../pages/CalculatorPage/BreedingCalculator'));
const ItemMergingPage = lazy(() => import('../pages/ItemMergingPage'));
const MarketplaceStatistics = lazy(() => import('../pages/Statistics/components/MarketplaceStatistics'));
const MutantPage = lazy(() => import('../pages/MutantPage'));

// eslint-disable-next-line react/display-name
export const WithProps = (Component, props) => (routeProps) => <Component {...routeProps} {...props} />;

const AppRoutes = (): JSX.Element => {
    const [onboardingWasCompleted] = useLocalStorage(ONBOARDING, Boolean);
    const { isEnabled } = useFeatureFlag('FELINES_ENABLED', { withLoading: true });

    if (!onboardingWasCompleted) {
        return (
            <Suspense fallback={<PageLoader />}>
                <Onboarding />
            </Suspense>
        );
    }

    return (
        <Base>
            <Suspense fallback={<PageLoader />}>
                <Switch>
                    <Route path={ROUTES.FIGHT} component={WarsPage} />
                    <Route path={ROUTES.CHOOSE_COLLECTIVE_FARM} component={ChooseCollectiveFarmPage} />
                    <Route path={ROUTES.CHOOSE_DUCK} component={ChooseDuckPage} />
                    <Route path={ROUTES.LOST} component={LostPage} />
                    <Route path={ROUTES.NO_WINNER} component={NoWinnersPage} />
                    <Route path={ROUTES.FARM} component={Portfolio} />
                    <Route path={ROUTES.DUCKLING} component={DucklingPage} />
                    <Route path={ROUTES.REBIRTH} component={Rebirth} />
                    <Route path={ROUTES.REBIRTH_TURTLE} component={Rebirth} />
                    <Route path={ROUTES.REBIRTH_CANINE} component={Rebirth} />
                    <Route path={ROUTES.REBIRTH_FELINE} component={Rebirth} />
                    <Route path={ROUTES.SHAKEIT} component={ShakeIt} />
                    <Route path={ROUTES.ITEM} component={ArtefactPage} />
                    <Route path={ROUTES.PETE} component={PetePage} />
                    <Route path={ROUTES.BREEDING} component={BreedingPage} />
                    <Route path={ROUTES.SWAP_EGG} component={SwapPage} />
                    <Route path={ROUTES.MARKETPLACE_OFFERS} component={Marketplace} />
                    <Route path={ROUTES.MARKETPLACE_BIDS} component={MyBidsPage} />
                    <Route path={ROUTES.MARKETPLACE_RENT} component={MarketplaceRental} />
                    <Route path={ROUTES.POOL} component={Pool} />
                    <Route path={ROUTES.STATISTICS} component={Statistics} />
                    <Route path={ROUTES.WARS_STATS_DETAILS} component={StatisticsStatsDetails} />
                    <Route path={ROUTES.WARS_STATS_PLAYERS_DETAILS} component={StatsPlayerDetails} />
                    <Route path={ROUTES.BREEDING_CALCULATOR} component={Calculator} />
                    <Route path={ROUTES.MARKETPLACE_STATISTICS} component={MarketplaceStatistics} />
                    <Route path={ROUTES.COLLECTIVE_FARMS} component={CollectiveFarms} />
                    <Route path={ROUTES.DUCK} component={DuckPage} />
                    <Route path={ROUTES.TURTLE} component={TurtlePage} />
                    <Route path={ROUTES.MUTANT} component={MutantPage} />
                    <Route path={ROUTES.CANINE} component={WithProps(AnimalPage, { animal: AnimalType.CANINES })} />
                    <Route path={ROUTES.FELINE} component={WithProps(AnimalPage, { animal: AnimalType.FELINES })} />
                    <Route path={ROUTES.ITEM_CRAFTING} component={ItemMergingPage} />
                    <Route path={ROUTES.GUIDE} component={Guide} />
                    <Route path={ROUTES.RAFFLE} component={Lottery} />
                    <Route path={ROUTES.ONBOARDING} component={Onboarding} />
                    <Route path={ROUTES.HATCH_DUCK} component={HatchDuck} />
                    <Route path={ROUTES.HATCH_TURTLE} component={HatchTurtle} />
                    <Route path={ROUTES.HATCH_CANINE} component={HatchCanine} />
                    <Route path={ROUTES.HATCH_FELINE} component={HatchFeline}>
                        {!isEnabled && <Redirect to="hatch-duck" />}
                    </Route>
                    <Route path={ROUTES.SETTINGS} component={Settings} />
                    <Route path={ROUTES.REFERRALS} component={Referrals} />
                    <Route path={ROUTES.BALANCE} component={Balance} />
                    <Route path={ROUTES.HISTORY} component={History} />
                    <Route path={ROUTES.PLAY_AND_EARN_MODAL} component={PlayAndEarnModal} />
                    <Route path={ROUTES.WELCOME} component={WelcomePage} />
                    <Route path={ROUTES.BUY_EGG_EXCHANGES} component={BuyEgg} />
                    <Route path={ROUTES.BUY_EGG} component={BuyEgg} />
                    <Route path={ROUTES.ADMIN_DUCKLING} component={AdminBabyDuckCleanPage} />
                    <Route path={ROUTES.ADMIN_WARS} component={AdminWarsBanPage} />
                    <Route path={ROUTES.ADMIN_WARS_MATCHES} component={AdminWarsMatchesPage} />
                    <Route path={ROUTES.ADMIN_WARS_ROUNDS} component={AdminWarsRoundsPage} />
                    <Route path={ROUTES.ADMIN_HUNT_CAUGHT_EGGS} component={AdminHuntCaughtEggsPage} />
                    <Route path={ROUTES.ADMIN_HUNT_DELETED_EGGS} component={AdminHuntDeletedEggsPage} />
                    <Route path={ROUTES.ADMIN_HUNT_DASHBOARD} component={AdminHuntDashboardPage} />
                    <Route path={ROUTES.ADMIN_HUNT_NOT_PAID_USERS} component={AdminHuntNotPaidUsersPage} />
                    <Route path={ROUTES.ADMIN_HUNT_CALENDAR} component={AdminHuntEggsCalendarPage} />
                    <Route path={ROUTES.ADMIN_HUNT_PLAYER} component={AdminHuntPlayerPage} />
                </Switch>
            </Suspense>
        </Base>
    );
};
export default AppRoutes;
