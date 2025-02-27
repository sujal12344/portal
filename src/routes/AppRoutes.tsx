import { lazy, Suspense } from 'react';
import { Route, Switch } from 'react-router-dom';

import { AnimalType } from '$shared/types/animals';

import { ONBOARDING } from '$/browser/localStorage';
import PageLoader from '$/components/common/PageLoader';
import Base from '$/components/layout/Base';
import ROUTES from '$/constants/routes';
import useLocalStorage from '$/hooks/local-storage';
import StatisticsStatsDetails from '$/pages/StatisticsStatsDetails';
import StatsPlayerDetails from '$/pages/StatsPlayersDetails';

const Guide = lazy(async () => import('../pages/GuidePage'));
const Onboarding = lazy(async () => import('../pages/OnboardingPage'));
const PlayAndEarnModal = lazy(async () => import('../pages/PlayAndEarnPage'));
// const Portfolio = lazy(() => import('../components/old-pages/Portfolio/Portfolio'));
const PortfolioV2 = lazy(async () => import('../pages/PortfolioPage'));
const DuckPage = lazy(async () => import('../pages/DuckPage'));
const TurtlePage = lazy(async () => import('../pages/TurtlePage'));
const AnimalPage = lazy(async () => import('../pages/AnimalPage'));
const DucklingPage = lazy(async () => import('../pages/DucklingPage'));
const BreedingPage = lazy(async () => import('../pages/AnimalBreedingPage'));
const CollectiveFarms = lazy(async () => import('../pages/CollectiveFarmsPage'));
const Marketplace = lazy(async () => import('$/pages/Marketplace'));
const MarketplaceRental = lazy(async () => import('$/pages/MarketplaceRental'));
const Pool = lazy(async () => import('$/pages/Pool'));
const MyBidsPage = lazy(async () => import('$/pages/MyBidsPage'));
const HatchDuck = lazy(async () => import('../pages/HatchDuckPage'));
const HatchTurtle = lazy(async () => import('../pages/HatchTurtlePage'));
const HatchCanine = lazy(async () => import('../pages/HatchCaninePage'));
const HatchFeline = lazy(async () => import('../pages/HatchFelinePage'));
const HatchEagle = lazy(async () => import('../pages/HatchEaglePage'));
const Settings = lazy(async () => import('../pages/SettingsPage'));
const Referrals = lazy(async () => import('../pages/ReferralsPage'));
const Rebirth = lazy(async () => import('../pages/RebirthPage/Rebirth'));
const ShakeIt = lazy(async () => import('../pages/ShakeItPage/ShakeItPage'));
const ArtefactPage = lazy(async () => import('../pages/ArtefactPage'));
const PetePage = lazy(async () => import('../pages/PetePage'));
const Balance = lazy(async () => import('../pages/BalancePage'));
const History = lazy(async () => import('../pages/HistoryPage'));
const WarsPage = lazy(async () => import('../components/old-pages/Wars'));
const WelcomePage = lazy(async () => import('../pages/WelcomePage'));
const ChooseCollectiveFarmPage = lazy(
    async () => import('../components/old-pages/Wars2/ChooseCollectiveFarm/ChooseCollectiveFarm'),
);
const ChooseDuckPage = lazy(async () => import('../components/old-pages/Wars2/ChooseDuck/ChooseDuck'));
const LostPage = lazy(async () => import('../components/old-pages/Wars2/Lost/Lost'));
const NoWinnersPage = lazy(async () => import('../components/old-pages/Wars2/NoWinners/NoWinners'));
const BuyEgg = lazy(async () => import('../pages/BuyEggPage'));
const AdminBabyDuckCleanPage = lazy(async () => import('../pages/AdminBabyDuckCleanPage'));
const AdminWarsBanPage = lazy(async () => import('../pages/AdminWarsBanPage'));
const AdminWarsMatchesPage = lazy(async () => import('../pages/AdminWarsMatchesPage'));
const AdminWarsRoundsPage = lazy(async () => import('../pages/AdminWarsRoundsPage'));
const AdminHuntCaughtEggsPage = lazy(async () => import('../pages/AdminHuntCaughtEggsPage'));
const AdminHuntDeletedEggsPage = lazy(async () => import('../pages/AdminHuntDeletedEggsPage'));
const AdminHuntDashboardPage = lazy(async () => import('../pages/AdminHuntDashboardPage'));
const AdminHuntNotPaidUsersPage = lazy(async () => import('../pages/AdminHuntNotPaidUsersPage'));
const AdminHuntEggsCalendarPage = lazy(async () => import('../pages/AdminHuntEggsCalendarPage'));
const AdminHuntPlayerPage = lazy(async () => import('../pages/AdminHuntPlayerPage'));
const Statistics = lazy(async () => import('../pages/Statistics'));
const Calculator = lazy(async () => import('../pages/CalculatorPage/BreedingCalculator'));
const ItemMergingPage = lazy(async () => import('../pages/ItemMergingPage'));
const MarketplaceStatistics = lazy(async () => import('../pages/Statistics/components/MarketplaceStatistics'));
const MutantPage = lazy(async () => import('../pages/MutantPage'));
const MutantsPlayground = lazy(async () => import('$/pages/MutantsPlayground'));

export const withProps = (Component, props) => (routeProps) => <Component {...routeProps} {...props} />;

const AppRoutes = (): JSX.Element => {
    const [onboardingWasCompleted] = useLocalStorage(ONBOARDING, Boolean);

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
                    <Route path={ROUTES.NEW_FARM} component={PortfolioV2} />
                    <Route path={ROUTES.DUCKLING} component={DucklingPage} />
                    <Route path={ROUTES.REBIRTH} component={Rebirth} />
                    <Route path={ROUTES.REBIRTH_TURTLE} component={Rebirth} />
                    <Route path={ROUTES.REBIRTH_CANINE} component={Rebirth} />
                    <Route path={ROUTES.REBIRTH_FELINE} component={Rebirth} />
                    <Route path={ROUTES.SHAKEIT} component={ShakeIt} />
                    <Route path={ROUTES.ITEM} component={ArtefactPage} />
                    <Route path={ROUTES.PETE} component={PetePage} />
                    <Route path={ROUTES.BREEDING} component={BreedingPage} />
                    <Route path={ROUTES.MARKETPLACE_OFFERS} component={Marketplace} />
                    <Route path={ROUTES.MARKETPLACE_BIDS} component={MyBidsPage} />
                    <Route path={ROUTES.MARKETPLACE_RENT} component={MarketplaceRental} />
                    <Route path={ROUTES.POOL} component={Pool} />
                    <Route path={ROUTES.STATISTICS} component={Statistics} />
                    <Route path={ROUTES.WARS_STATS_DETAILS} component={StatisticsStatsDetails} />
                    <Route path={ROUTES.WARS_STATS_PLAYERS_DETAILS} component={StatsPlayerDetails} />
                    <Route path={ROUTES.BREEDING_CALCULATOR} component={Calculator} />
                    <Route path={ROUTES.MUTANTS_PLAYGROUND} component={MutantsPlayground} />
                    <Route path={ROUTES.MARKETPLACE_STATISTICS} component={MarketplaceStatistics} />
                    <Route path={ROUTES.COLLECTIVE_FARMS} component={CollectiveFarms} />
                    <Route path={ROUTES.DUCK} component={DuckPage} />
                    <Route path={ROUTES.TURTLE} component={TurtlePage} />
                    <Route path={ROUTES.MUTANT} component={MutantPage} />
                    <Route path={ROUTES.CANINE} component={withProps(AnimalPage, { animal: AnimalType.CANINES })} />
                    <Route path={ROUTES.FELINE} component={withProps(AnimalPage, { animal: AnimalType.FELINES })} />
                    <Route path={ROUTES.EAGLE} component={withProps(AnimalPage, { animal: AnimalType.EAGLES })} />
                    <Route path={ROUTES.ITEM_CRAFTING} component={ItemMergingPage} />
                    <Route path={ROUTES.GUIDE} component={Guide} />
                    <Route path={ROUTES.ONBOARDING} component={Onboarding} />
                    <Route path={ROUTES.HATCH_DUCK} component={HatchDuck} />
                    <Route path={ROUTES.HATCH_TURTLE} component={HatchTurtle} />
                    <Route path={ROUTES.HATCH_CANINE} component={HatchCanine} />
                    <Route path={ROUTES.HATCH_FELINE} component={HatchFeline} />
                    <Route path={ROUTES.HATCH_EAGLE} component={HatchEagle} />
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
