import { lazy, Suspense } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';

import PageLoader from '$/components/common/PageLoader';
import ROUTES from '$/constants/routes';

import { AnimalType } from '$shared/types/animals';
import { ONBOARDING } from '$/browser/localStorage';

import Base from '$/components/layout/Base';
import useLocalStorage from '$/hooks/local-storage';
import StatisticsStatsDetails from '$/pages/StatisticsStatsDetails';
import StatsPlayerDetails from '$/pages/StatsPlayersDetails';
import MarketDucksPage from './pages/DuckHuntNeedADuck/MarketDucksPage';
import DuckHuntLaunchLanding from './pages/DuckHuntLaunchLanding';
import DuckHuntLanding from './pages/DuckHuntLanding/index';
import DuckHuntMarketplace from '$/pages/DuckHuntMarketplace';
import DuckHuntLandingRedirect from './pages/DuckHuntLanding/DuckHuntLandingRedirect';
import UnderConstructionPage from './pages/UnderConstructionPage';
import DuckHuntGetEgg from '$/pages/DuckHuntGetEgg';
import DuckHuntRewards from '$/pages/DuckHuntRewards';
import DuckHuntProfilePets from '$/pages/DuckHuntProfilePets';
import DuckHuntProfile from '$/pages/DuckHuntProfile';
import MyDucksPage from '$/pages/DuckHuntNeedADuck/MyDucksPage';
import DuckHuntMapPage from '$/pages/DuckHuntMapPage';
import { QrHuntContextProvider } from '$/pages/QRHuntingLanding/QrHuntContext';
import { QR_HUNT_EVENT } from '$shared/enums';
import CONFIG from '$/pages/QRHuntingLanding/configs';
import { PortfolioTabs } from './pages/PortfolioPage/utils/types';
import MutantPlayground from './pages/MutantsPlayground';
import Rules from './components/old-pages/Wars/Rules';
import Leaderboard from './components/old-pages/Wars/Leaderboard';
import PersonalLeaderboard from './components/old-pages/Wars/PersonalLeaderboard';
import useFeatureFlag from './hooks/features/useFeatureFlag';
import DuckHuntProfileSkills from './pages/DuckHuntProfileSkills';
import DuckHuntLeaderboardPage from './pages/DuckHuntLeaderboardPage';

const Guide = lazy(async () => import('./pages/GuidePage'));
const Onboarding = lazy(async () => import('./pages/OnboardingPage'));
const PlayAndEarnModal = lazy(async () => import('./pages/PlayAndEarnPage'));
const PortfolioV2 = lazy(async () => import('./pages/PortfolioPage'));
const DuckPage = lazy(async () => import('./pages/DuckPage'));
const AnimalPage = lazy(async () => import('./pages/AnimalPage'));
const DucklingPage = lazy(async () => import('./pages/DucklingPage'));
const BreedingPage = lazy(async () => import('./pages/AnimalBreedingPage/AnimalBreedingPage'));
const CollectiveFarms = lazy(async () => import('./pages/CollectiveFarmsPage'));
const Marketplace = lazy(async () => import('$/pages/Marketplace'));
const MarketplaceRental = lazy(async () => import('$/pages/MarketplaceRental'));
const Pool = lazy(async () => import('$/pages/Pool'));
const MyBidsPage = lazy(async () => import('$/pages/MyBidsPage'));
const HatchDuck = lazy(async () => import('./pages/HatchDuckPage'));
const HatchTurtle = lazy(async () => import('./pages/HatchTurtlePage'));
const HatchCanine = lazy(async () => import('./pages/HatchCaninePage'));
const HatchFeline = lazy(async () => import('./pages/HatchFelinePage'));
const HatchEagle = lazy(async () => import('./pages/HatchEaglePage'));
const Settings = lazy(async () => import('./pages/SettingsPage'));
const Referrals = lazy(async () => import('./pages/ReferralsPage'));
const Rebirth = lazy(async () => import('./pages/RebirthPage/Rebirth'));
const ShakeIt = lazy(async () => import('./pages/ShakeItPage/ShakeItPage'));
const ArtefactPage = lazy(async () => import('./pages/ArtefactPage'));
const PetePage = lazy(async () => import('./pages/PetePage'));
const Balance = lazy(async () => import('./pages/BalancePage'));
const History = lazy(async () => import('./pages/HistoryPage'));
const WarsPage = lazy(async () => import('./components/old-pages/Wars'));
const Gameplay = lazy(async () => import('./components/old-pages/Wars/Gameplay'));
const WelcomePage = lazy(async () => import('./pages/WelcomePage'));
const ChooseCollectiveFarmPage = lazy(
    async () => import('./components/old-pages/Wars2/ChooseCollectiveFarm/ChooseCollectiveFarm'),
);
const ChooseDuckPage = lazy(async () => import('./components/old-pages/Wars2/ChooseDuck/ChooseDuck'));
const LostPage = lazy(async () => import('./components/old-pages/Wars2/Lost/Lost'));
const NoWinnersPage = lazy(async () => import('./components/old-pages/Wars2/NoWinners/NoWinners'));
const BuyEgg = lazy(async () => import('./pages/BuyEggPage'));
const AdminBabyDuckCleanPage = lazy(async () => import('./pages/AdminBabyDuckCleanPage'));
const AdminWarsBanPage = lazy(async () => import('./pages/AdminWarsBanPage'));
const AdminWarsMatchesPage = lazy(async () => import('./pages/AdminWarsMatchesPage'));
const AdminWarsRoundsPage = lazy(async () => import('./pages/AdminWarsRoundsPage'));
const AdminHuntCaughtEggsPage = lazy(async () => import('./pages/AdminHuntCaughtEggsPage'));
const AdminHuntDeletedEggsPage = lazy(async () => import('./pages/AdminHuntDeletedEggsPage'));
const AdminHuntDashboardPage = lazy(async () => import('./pages/AdminHuntDashboardPage'));
const AdminHuntNotPaidUsersPage = lazy(async () => import('./pages/AdminHuntNotPaidUsersPage'));
const AdminHuntEggsCalendarPage = lazy(async () => import('./pages/AdminHuntEggsCalendarPage'));
const AdminHuntPlayerPage = lazy(async () => import('./pages/AdminHuntPlayerPage'));
const Statistics = lazy(async () => import('./pages/Statistics'));
const Calculator = lazy(async () => import('./pages/CalculatorPage/BreedingCalculator'));
const ItemMergingPage = lazy(async () => import('./pages/ItemMergingPage'));
const MarketplaceStatistics = lazy(async () => import('./pages/Statistics/components/MarketplaceStatistics'));
const MutantPage = lazy(async () => import('./pages/MutantPage'));
const LoginPage = lazy(async () => import('./pages/LoginPage/LoginPage'));
const CodeRedeemPage = lazy(async () => import('./pages/QRHuntingLanding/CodeRedeemPage'));
const MainPage = lazy(async () => import('./pages/QRHuntingLanding/MainPage'));
const OtherUserViewerPage = lazy(async () => import('./pages/OtherUserViewerPage'));
const MainLandingPage = lazy(async () => import('./pages/LandingMain'));
const PrivacyPolicyPage = lazy(async () => import('./pages/PrivacyPolicyPage'));
const JackpotPage = lazy(async () => import('./pages/JackpotPage'));

const BrowserRoutes = () => {
    const location = useLocation();
    const isLeaderboardEnabled = useFeatureFlag('LEADERBOARD_ENABLED');
    const isSkillTreeEnabled = useFeatureFlag('SKILL_TREE_ENABLED');

    const [onboardingWasCompleted] = useLocalStorage(ONBOARDING, Boolean);

    if (!onboardingWasCompleted) {
        return (
            <Suspense fallback={<PageLoader />}>
                <Onboarding />
            </Suspense>
        );
    }

    return (
        <Suspense fallback={<PageLoader />}>
            <Routes location={location}>
                <Route path="*" element={<MainLandingPage />} />
                <Route path={ROUTES.PRIVACY_POLICY} element={<PrivacyPolicyPage />} />
                <Route path={ROUTES.AS} element={<OtherUserViewerPage />} />
                <Route
                    path={ROUTES.FIGHT}
                    element={
                        <Base>
                            <WarsPage />
                        </Base>
                    }
                />
                <Route
                    path="promo/fight/farms"
                    element={
                        <Base>
                            <ChooseCollectiveFarmPage />
                        </Base>
                    }
                />
                <Route
                    path="promo/fight/farms/leaderboard"
                    element={
                        <Base>
                            <Leaderboard />
                        </Base>
                    }
                />
                <Route
                    path="promo/fight/leaderboard"
                    element={
                        <Base>
                            <PersonalLeaderboard />
                        </Base>
                    }
                />
                <Route
                    path="promo/fight/rules"
                    element={
                        <Base>
                            <Rules />
                        </Base>
                    }
                />
                <Route
                    path="promo/fight/gameplay/:gameId?"
                    element={
                        <Base>
                            <Gameplay />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.CHOOSE_COLLECTIVE_FARM}
                    element={
                        <Base>
                            <ChooseCollectiveFarmPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.CHOOSE_DUCK}
                    element={
                        <Base>
                            <ChooseDuckPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.LOST}
                    element={
                        <Base>
                            <LostPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.NO_WINNER}
                    element={
                        <Base>
                            <NoWinnersPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.DUCKLING}
                    element={
                        <Base>
                            <DucklingPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.REBIRTH_DUCK}
                    element={
                        <Base>
                            <Rebirth />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.REBIRTH_TURTLE}
                    element={
                        <Base>
                            <Rebirth />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.REBIRTH_CANINE}
                    element={
                        <Base>
                            <Rebirth />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.REBIRTH_FELINE}
                    element={
                        <Base>
                            <Rebirth />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.REBIRTH_EAGLE}
                    element={
                        <Base>
                            <Rebirth />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.SHAKEIT}
                    element={
                        <Base>
                            <ShakeIt />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.ITEM}
                    element={
                        <Base>
                            <ArtefactPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.PETE}
                    element={
                        <Base>
                            <PetePage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.BREEDING}
                    element={
                        <Base>
                            <BreedingPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.DUCK_BREEDING}
                    element={
                        <Base>
                            <BreedingPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.TURTLES_BREEDING}
                    element={
                        <Base>
                            <BreedingPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.CANINES_BREEDING}
                    element={
                        <Base>
                            <BreedingPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.FELINES_BREEDING}
                    element={
                        <Base>
                            <BreedingPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.EAGLES_BREEDING}
                    element={
                        <Base>
                            <BreedingPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.MUTANTS_BREEDING}
                    element={
                        <Base>
                            <BreedingPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.MUTANTS_PLAYGROUND}
                    element={
                        <Base>
                            <MutantPlayground />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.MARKETPLACE_OFFERS}
                    element={
                        <Base>
                            <Marketplace />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.MARKETPLACE_BIDS}
                    element={
                        <Base>
                            <MyBidsPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.MARKETPLACE_RENT}
                    element={
                        <Base>
                            <MarketplaceRental />
                        </Base>
                    }
                />
                <Route path={ROUTES.POOL} element={<Navigate to={ROUTES.POOL_ROUTES} replace />} />
                <Route
                    path={ROUTES.POOL_ROUTES}
                    element={
                        <Base>
                            <Pool />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.STATISTICS}
                    element={
                        <Base>
                            <Statistics />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.WARS_STATS_DETAILS}
                    element={
                        <Base>
                            <StatisticsStatsDetails />
                        </Base>
                    }
                />
                <Route path={ROUTES.WARS_STATS_PLAYERS_DETAILS} element={<StatsPlayerDetails />} />
                <Route path={ROUTES.BREEDING_CALCULATOR} element={<Calculator />} />
                <Route path={ROUTES.MARKETPLACE_STATISTICS} element={<MarketplaceStatistics />} />
                <Route
                    path={ROUTES.COLLECTIVE_FARMS}
                    element={
                        <Base>
                            <CollectiveFarms />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.DUCK}
                    element={
                        <Base>
                            <DuckPage withoutHeader={false} />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.TURTLE}
                    element={
                        <Base>
                            <AnimalPage withoutHeader={false} animal={AnimalType.TURTLES} />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.MUTANT}
                    element={
                        <Base>
                            <MutantPage withoutHeader={false} />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.CANINE}
                    element={
                        <Base>
                            <AnimalPage withoutHeader={false} animal={AnimalType.CANINES} />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.FELINE}
                    element={
                        <Base>
                            <AnimalPage withoutHeader={false} animal={AnimalType.FELINES} />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.EAGLE}
                    element={
                        <Base>
                            <AnimalPage withoutHeader={false} animal={AnimalType.EAGLES} />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.ITEM_CRAFTING}
                    element={
                        <Base>
                            <ItemMergingPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.GUIDE}
                    element={
                        <Base>
                            <Guide />
                        </Base>
                    }
                />
                <Route path={ROUTES.ONBOARDING} element={<Onboarding />} />
                <Route
                    path={ROUTES.HATCH_DUCK}
                    element={
                        <Base>
                            <HatchDuck />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.HATCH_TURTLE}
                    element={
                        <Base>
                            <HatchTurtle />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.HATCH_CANINE}
                    element={
                        <Base>
                            <HatchCanine />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.HATCH_FELINE}
                    element={
                        <Base>
                            <HatchFeline />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.HATCH_EAGLE}
                    element={
                        <Base>
                            <HatchEagle />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.SETTINGS}
                    element={
                        <Base>
                            <Settings />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.REFERRALS}
                    element={
                        <Base>
                            <Referrals />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.BALANCE}
                    element={
                        <Base>
                            <Balance />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.HISTORY}
                    element={
                        <Base>
                            <History />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.PLAY_AND_EARN_MODAL}
                    element={
                        <Base>
                            <PlayAndEarnModal />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.WELCOME}
                    element={
                        <Base>
                            <WelcomePage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.BUY_EGG_EXCHANGES}
                    element={
                        <Base>
                            <BuyEgg />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.BUY_EGG}
                    element={
                        <Base>
                            <BuyEgg />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.ADMIN_DUCKLING}
                    element={
                        <Base>
                            <AdminBabyDuckCleanPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.ADMIN_WARS}
                    element={
                        <Base>
                            <AdminWarsBanPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.ADMIN_WARS_MATCHES}
                    element={
                        <Base>
                            <AdminWarsMatchesPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.ADMIN_WARS_ROUNDS}
                    element={
                        <Base>
                            <AdminWarsRoundsPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.ADMIN_HUNT_CAUGHT_EGGS}
                    element={
                        <Base>
                            <AdminHuntCaughtEggsPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.ADMIN_HUNT_DELETED_EGGS}
                    element={
                        <Base>
                            <AdminHuntDeletedEggsPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.ADMIN_HUNT_DASHBOARD}
                    element={
                        <Base>
                            <AdminHuntDashboardPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.ADMIN_HUNT_NOT_PAID_USERS}
                    element={
                        <Base>
                            <AdminHuntNotPaidUsersPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.ADMIN_HUNT_CALENDAR}
                    element={
                        <Base>
                            <AdminHuntEggsCalendarPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.ADMIN_HUNT_PLAYER}
                    element={
                        <Base>
                            <AdminHuntPlayerPage />
                        </Base>
                    }
                />
                <Route path={ROUTES.HUNT_NEED_DUCK} element={<MarketDucksPage />} />
                <Route path={ROUTES.LANDING_HUNT_LAUNCH} element={<DuckHuntLaunchLanding />} />
                <Route path={ROUTES.HUNT_LANDING} element={<DuckHuntLanding />} />
                <Route path={ROUTES.HUNT_MARKETPLACE} element={<DuckHuntMarketplace />} />
                <Route path={ROUTES.HUNT} element={<DuckHuntLandingRedirect />} />
                <Route path={ROUTES.HUNT_LANDING_US} element={<DuckHuntLanding />} />
                <Route path={ROUTES.HUNT_LANDING_UK} element={<DuckHuntLanding />} />
                <Route path={ROUTES.HUNT_LANDING_ES} element={<DuckHuntLanding />} />
                <Route path={ROUTES.HUNT_LANDING_DE} element={<DuckHuntLanding />} />
                <Route path={ROUTES.HUNT_LANDING_JP} element={<DuckHuntLanding />} />
                <Route path={ROUTES.HUNT_LANDING_RU} element={<DuckHuntLanding />} />
                <Route path={ROUTES.HUNT_LANDING_PH} element={<DuckHuntLanding />} />
                <Route path={ROUTES.HUNT_LANDING_KR} element={<DuckHuntLanding />} />
                <Route path={ROUTES.HUNT_REWARDS} element={<DuckHuntRewards />} />
                <Route path={ROUTES.HUNT_GET_EGG} element={<DuckHuntGetEgg />} />
                <Route path={ROUTES.HUNT_PROFILE_PETS} element={<DuckHuntProfilePets />} />
                <Route path={ROUTES.HUNT_PROFILE} element={<DuckHuntProfile />} />
                <Route path={ROUTES.HUNT_NEED_DUCK_MARKETPLACE} element={<MarketDucksPage />} />
                <Route path={ROUTES.HUNT_NEED_DUCK_MY_DUCKS} element={<MyDucksPage />} />
                <Route path={ROUTES.HUNT_NEED_DUCK} element={<MarketDucksPage />} />
                {isSkillTreeEnabled && (
                    <Route path={ROUTES.HUNT_PROFILE_SKILL_TREE} element={<DuckHuntProfileSkills />} />
                )}
                {isLeaderboardEnabled && <Route path={ROUTES.HUNT_LEADERBOARD} element={<DuckHuntLeaderboardPage />} />}
                <Route path={ROUTES.HUNT_DUCK} element={<DuckPage withoutHeader={true} />} />
                <Route path={ROUTES.HUNT_MAP} element={<DuckHuntMapPage />} />
                <Route path={ROUTES.HUNT} element={<DuckHuntLandingRedirect />} />

                <Route
                    path="/hunt/*"
                    element={
                        <Base>
                            <UnderConstructionPage />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.NEW_FARM}
                    element={
                        <Base>
                            <PortfolioV2 nftType={AnimalType.DUCKS} />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.NEW_FARM_DUCKS}
                    element={
                        <Base>
                            <PortfolioV2 nftType={AnimalType.DUCKS} />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.NEW_FARM_TURTLES}
                    element={
                        <Base>
                            <PortfolioV2 nftType={AnimalType.TURTLES} />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.NEW_FARM_CANINES}
                    element={
                        <Base>
                            <PortfolioV2 nftType={AnimalType.CANINES} />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.NEW_FARM_FELINES}
                    element={
                        <Base>
                            <PortfolioV2 nftType={AnimalType.FELINES} />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.NEW_FARM_MUTANTS}
                    element={
                        <Base>
                            <PortfolioV2 nftType={AnimalType.MUTANTS} />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.NEW_FARM_EAGLES}
                    element={
                        <Base>
                            <PortfolioV2 nftType={AnimalType.EAGLES} />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.NEW_FARM_DUCKLINGS}
                    element={
                        <Base>
                            <PortfolioV2 nftType={PortfolioTabs.DUCKLING} />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.NEW_FARM_REBIRTH}
                    element={
                        <Base>
                            <PortfolioV2 nftType={PortfolioTabs.REBIRTH} />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.NEW_FARM_SHAKE_IT}
                    element={
                        <Base>
                            <PortfolioV2 nftType={PortfolioTabs.SHAKEIT} />
                        </Base>
                    }
                />
                <Route
                    path={ROUTES.NEW_FARM_ITEMS}
                    element={
                        <Base>
                            <PortfolioV2 nftType={PortfolioTabs.ITEM} />
                        </Base>
                    }
                />

                {/* LoginRoutes */}
                <Route path={ROUTES.LOGIN_SEED} element={<LoginPage />} />
                <Route path={ROUTES.LOGIN} element={<LoginPage />} />

                {/* LandingRoutes */}
                <Route path={ROUTES.LANDING} element={<MainLandingPage />} />

                {/* DuckWarRoutes  */}
                <Route path="/w2/promo/fight/farms" element={<ChooseCollectiveFarmPage />} />
                <Route path="/w2/choose-collective-farm" element={<ChooseCollectiveFarmPage />} />

                {/* EventsRouter  */}
                <Route path={ROUTES.NFT_NYC} element={<DuckHuntLanding />} />
                <Route path={ROUTES.METAVERSE_DAY} element={<DuckHuntLanding />} />
                <Route
                    path={ROUTES.NFT_NYC_PROMO}
                    element={
                        <QrHuntContextProvider value={CONFIG[QR_HUNT_EVENT.NFT_NYC]}>
                            <CodeRedeemPage />
                        </QrHuntContextProvider>
                    }
                />
                <Route
                    path={ROUTES.CONSENSUS}
                    element={
                        <QrHuntContextProvider value={CONFIG[QR_HUNT_EVENT.CONSENSUS]}>
                            <MainPage />
                        </QrHuntContextProvider>
                    }
                />
                <Route
                    path={ROUTES.CONSENSUS_PROMO}
                    element={
                        <QrHuntContextProvider value={CONFIG[QR_HUNT_EVENT.CONSENSUS]}>
                            <CodeRedeemPage />
                        </QrHuntContextProvider>
                    }
                />
                <Route
                    path={ROUTES.PERMISSIONLESS}
                    element={
                        <QrHuntContextProvider value={CONFIG[QR_HUNT_EVENT.PERMISSIONLESS]}>
                            <MainPage />
                        </QrHuntContextProvider>
                    }
                />
                <Route
                    path={ROUTES.PERMISSIONLESS_PROMO}
                    element={
                        <QrHuntContextProvider value={CONFIG[QR_HUNT_EVENT.PERMISSIONLESS]}>
                            <CodeRedeemPage />
                        </QrHuntContextProvider>
                    }
                />
                <Route path={ROUTES.JACKPOT} element={<JackpotPage />} />
            </Routes>
        </Suspense>
    );
};

export default BrowserRoutes;
