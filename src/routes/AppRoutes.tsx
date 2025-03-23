import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';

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
                <Routes>
                    <Route path={ROUTES.FIGHT} element={<WarsPage />} />
                    <Route path={ROUTES.CHOOSE_COLLECTIVE_FARM} element={<ChooseCollectiveFarmPage />} />
                    <Route path={ROUTES.CHOOSE_DUCK} element={<ChooseDuckPage />} />
                    <Route path={ROUTES.LOST} element={<LostPage />} />
                    <Route path={ROUTES.NO_WINNER} element={<NoWinnersPage />} />
                    {/* <Route path={ROUTES.NEW_FARM} element={<PortfolioV2 />} /> */}
                    <Route path={ROUTES.DUCKLING} element={<DucklingPage />} />
                    <Route path={ROUTES.REBIRTH_DUCK} element={<Rebirth />} />
                    <Route path={ROUTES.REBIRTH_TURTLE} element={<Rebirth />} />
                    <Route path={ROUTES.REBIRTH_CANINE} element={<Rebirth />} />
                    <Route path={ROUTES.REBIRTH_FELINE} element={<Rebirth />} />
                    <Route path={ROUTES.REBIRTH_EAGLE} element={<Rebirth />} />
                    <Route path={ROUTES.SHAKEIT} element={<ShakeIt />} />
                    <Route path={ROUTES.ITEM} element={<ArtefactPage />} />
                    <Route path={ROUTES.PETE} element={<PetePage />} />
                    <Route path={ROUTES.BREEDING} element={<BreedingPage />} />
                    <Route path={ROUTES.MARKETPLACE_OFFERS} element={<Marketplace />} />z
                    <Route path={ROUTES.MARKETPLACE_BIDS} element={<MyBidsPage />} />
                    <Route path={ROUTES.MARKETPLACE_RENT} element={<MarketplaceRental />} />
                    <Route path={ROUTES.POOL} element={<Pool />} />
                    <Route path={ROUTES.STATISTICS} element={<Statistics />} />
                    <Route path={ROUTES.WARS_STATS_DETAILS} element={<StatisticsStatsDetails />} />
                    <Route path={ROUTES.WARS_STATS_PLAYERS_DETAILS} element={<StatsPlayerDetails />} />
                    <Route path={ROUTES.BREEDING_CALCULATOR} element={<Calculator />} />
                    <Route path={ROUTES.MARKETPLACE_STATISTICS} element={<MarketplaceStatistics />} />
                    <Route path={ROUTES.COLLECTIVE_FARMS} element={<CollectiveFarms />} />
                    <Route path={ROUTES.DUCK} element={<DuckPage withoutHeader />} />
                    <Route path={ROUTES.TURTLE} element={<TurtlePage withoutHeader />} />
                    <Route path={ROUTES.MUTANT} element={<MutantPage withoutHeader />} />
                    <Route path={ROUTES.CANINE} element={<AnimalPage withoutHeader animal={AnimalType.CANINES} />} />
                    <Route path={ROUTES.FELINE} element={<AnimalPage withoutHeader animal={AnimalType.FELINES} />} />
                    <Route path={ROUTES.ITEM_CRAFTING} element={<ItemMergingPage />} />
                    <Route path={ROUTES.GUIDE} element={<Guide />} />
                    <Route path={ROUTES.ONBOARDING} element={<Onboarding />} />
                    <Route path={ROUTES.MUTANTS_PLAYGROUND} element={MutantsPlayground} />
                    <Route path={ROUTES.HATCH_DUCK} element={<HatchDuck />} />
                    <Route path={ROUTES.HATCH_TURTLE} element={<HatchTurtle />} />
                    <Route path={ROUTES.HATCH_CANINE} element={<HatchCanine />} />
                    <Route path={ROUTES.HATCH_FELINE} element={<HatchFeline />} />
                    <Route path={ROUTES.HATCH_EAGLE} element={HatchEagle} />
                    <Route path={ROUTES.SETTINGS} element={<Settings />} />
                    <Route path={ROUTES.REFERRALS} element={<Referrals />} />
                    <Route path={ROUTES.BALANCE} element={<Balance />} />
                    <Route path={ROUTES.HISTORY} element={<History />} />
                    <Route path={ROUTES.PLAY_AND_EARN_MODAL} element={<PlayAndEarnModal />} />
                    <Route path={ROUTES.WELCOME} element={<WelcomePage />} />
                    <Route path={ROUTES.BUY_EGG_EXCHANGES} element={<BuyEgg />} />
                    <Route path={ROUTES.BUY_EGG} element={<BuyEgg />} />
                    <Route path={ROUTES.ADMIN_DUCKLING} element={<AdminBabyDuckCleanPage />} />
                    <Route path={ROUTES.ADMIN_WARS} element={<AdminWarsBanPage />} />
                    <Route path={ROUTES.ADMIN_WARS_MATCHES} element={<AdminWarsMatchesPage />} />
                    <Route path={ROUTES.ADMIN_WARS_ROUNDS} element={<AdminWarsRoundsPage />} />
                    <Route path={ROUTES.ADMIN_HUNT_CAUGHT_EGGS} element={<AdminHuntCaughtEggsPage />} />
                    <Route path={ROUTES.ADMIN_HUNT_DELETED_EGGS} element={<AdminHuntDeletedEggsPage />} />
                    <Route path={ROUTES.ADMIN_HUNT_DASHBOARD} element={<AdminHuntDashboardPage />} />
                    <Route path={ROUTES.ADMIN_HUNT_NOT_PAID_USERS} element={<AdminHuntNotPaidUsersPage />} />
                    <Route path={ROUTES.ADMIN_HUNT_CALENDAR} element={<AdminHuntEggsCalendarPage />} />
                    <Route path={ROUTES.ADMIN_HUNT_PLAYER} element={<AdminHuntPlayerPage />} />
                </Routes>
            </Suspense>
        </Base>
    );
};
export default AppRoutes;
