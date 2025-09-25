import { Route, Routes } from 'react-router-dom';

import PageLoader from '$/components/common/PageLoader';
import ROUTES from '$/constants/routes';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';
import useHuntTheme from '$/hooks/themes/useHuntTheme';
import { useTurnOffIntercom } from '$/hooks/useTurnOffIntercom';
import DuckHuntGetEgg from '$/pages/DuckHuntGetEgg';
import DuckHuntLanding from '$/pages/DuckHuntLanding';
import DuckHuntLandingRedirect from '$/pages/DuckHuntLanding/DuckHuntLandingRedirect';
import DuckHuntLaunchLanding from '$/pages/DuckHuntLaunchLanding';
import DuckHuntLeaderboardPage from '$/pages/DuckHuntLeaderboardPage';
import DuckHuntMapPage from '$/pages/DuckHuntMapPage';
import DuckHuntMarketplace from '$/pages/DuckHuntMarketplace';
import MarketDucksPage from '$/pages/DuckHuntNeedADuck/MarketDucksPage';
import MyDucksPage from '$/pages/DuckHuntNeedADuck/MyDucksPage';
import DuckHuntProfile from '$/pages/DuckHuntProfile';
import DuckHuntProfilePets from '$/pages/DuckHuntProfilePets';
import DuckHuntProfileSkills from '$/pages/DuckHuntProfileSkills';
import DuckHuntRewards from '$/pages/DuckHuntRewards';
import DuckPage from '$/pages/DuckPage';
import UnderConstructionPage from '$/pages/UnderConstructionPage';

const DuckHuntLandingRoutes = () => (
    <Routes>
        <Route path={ROUTES.HUNT_LANDING_US} element={<DuckHuntLanding />} />
        <Route path={ROUTES.HUNT_LANDING_UK} element={<DuckHuntLanding />} />
        <Route path={ROUTES.HUNT_LANDING_ES} element={<DuckHuntLanding />} />
        <Route path={ROUTES.HUNT_LANDING_DE} element={<DuckHuntLanding />} />
        <Route path={ROUTES.HUNT_LANDING_JP} element={<DuckHuntLanding />} />
        <Route path={ROUTES.HUNT_LANDING_RU} element={<DuckHuntLanding />} />
        <Route path={ROUTES.HUNT_LANDING_PH} element={<DuckHuntLanding />} />
        <Route path={ROUTES.HUNT_LANDING_KR} element={<DuckHuntLanding />} />
    </Routes>
);

const DuckHuntRoutes = (): JSX.Element | null => {
    useTurnOffIntercom();
    const { isEnabled: isHuntDisabled, isLoading } = useFeatureFlag('HUNT_DISABLED', { withLoading: true });
    const { isLoading: isThemeLoading } = useHuntTheme();
    const isLeaderboardEnabled = useFeatureFlag('LEADERBOARD_ENABLED');
    const isSkillTreeEnabled = useFeatureFlag('SKILL_TREE_ENABLED');

    if (isLoading || isThemeLoading) {
        return <PageLoader />;
    }

    if (isHuntDisabled) {
        return (
            <Routes>
                <Route path={ROUTES.LANDING_HUNT_LAUNCH} element={<DuckHuntLaunchLanding />} />
                <Route path={ROUTES.HUNT_LANDING} element={<DuckHuntLandingRoutes />} />
                <Route path={ROUTES.HUNT} element={<DuckHuntLandingRedirect />} />
                <Route element={<UnderConstructionPage />} />
            </Routes>
        );
    }

    return (
        <Routes>
            <Route path={ROUTES.LANDING_HUNT_LAUNCH} element={<DuckHuntLaunchLanding />} />
            <Route path={ROUTES.HUNT_LANDING} element={<DuckHuntLandingRoutes />} />
            <Route path={ROUTES.HUNT_MARKETPLACE} element={<DuckHuntMarketplace />} />
            <Route path={ROUTES.HUNT_REWARDS} element={<DuckHuntRewards />} />
            <Route path={ROUTES.HUNT_GET_EGG} element={<DuckHuntGetEgg />} />
            {isSkillTreeEnabled && <Route path={ROUTES.HUNT_PROFILE_SKILL_TREE} element={<DuckHuntProfileSkills />} />}
            <Route path={ROUTES.HUNT_PROFILE_PETS} element={<DuckHuntProfilePets />} />
            <Route path={ROUTES.HUNT_PROFILE} element={<DuckHuntProfile />} />
            <Route path={ROUTES.HUNT_NEED_DUCK_MARKETPLACE} element={<MarketDucksPage />} />
            <Route path={ROUTES.HUNT_NEED_DUCK_MY_DUCKS} element={<MyDucksPage />} />
            <Route path={ROUTES.HUNT_NEED_DUCK} element={<MarketDucksPage />} />
            <Route path={ROUTES.HUNT_DUCK}>
                <DuckPage withoutHeader />
            </Route>
            {isLeaderboardEnabled && <Route path={ROUTES.HUNT_LEADERBOARD} element={<DuckHuntLeaderboardPage />} />}
            <Route path={ROUTES.HUNT_MAP} element={<DuckHuntMapPage />} />
            <Route path={ROUTES.HUNT} element={<DuckHuntLandingRedirect />} />
        </Routes>
    );
};

export default DuckHuntRoutes;
