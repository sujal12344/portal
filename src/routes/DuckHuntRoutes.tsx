import { Switch, Route, Redirect } from 'react-router-dom';

import ROUTES from '$/constants/routes';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';
import PageLoader from '$/components/common/PageLoader';
import DuckHuntProfile from '$/pages/DuckHuntProfile';
import DuckHuntLanding from '$/pages/DuckHuntLanding';
import DuckHuntMapPage from '$/pages/DuckHuntMapPage';
import MarketDucksPage from '$/pages/DuckHuntNeedADuck/MarketDucksPage';
import MyDucksPage from '$/pages/DuckHuntNeedADuck/MyDucksPage';
import DuckPage from '$/pages/DuckPage';
import DuckHuntGetEgg from '$/pages/DuckHuntGetEgg';
import DuckHuntRewards from '$/pages/DuckHuntRewards';
import DuckHuntMarketplace from '$/pages/DuckHuntMarketplace';
import UnderConstructionPage from '$/pages/UnderConstructionPage';
import DuckHuntLeaderboardPage from '$/pages/DuckHuntLeaderboardPage';
import DuckHuntLandingRedirect from '$/pages/DuckHuntLanding/DuckHuntLandingRedirect';
import DuckHuntProfileSkills from '$/pages/DuckHuntProfileSkills';
import DuckHuntLaunchLanding from '$/pages/DuckHuntLaunchLanding';
import useHuntTheme from '$/hooks/themes/useHuntTheme';
import DuckHuntProfilePets from '$/pages/DuckHuntProfilePets';

const DuckHuntLandingRoutes = () => (
    <Switch>
        <Route path={ROUTES.HUNT_LANDING_US} component={DuckHuntLanding} />
        <Route path={ROUTES.HUNT_LANDING_UK} component={DuckHuntLanding} />
        <Route path={ROUTES.HUNT_LANDING_ES} component={DuckHuntLanding} />
        <Route path={ROUTES.HUNT_LANDING_DE} component={DuckHuntLanding} />
        <Route path={ROUTES.HUNT_LANDING_JP} component={DuckHuntLanding} />
        <Route path={ROUTES.HUNT_LANDING_RU} component={DuckHuntLanding} />
        <Route path={ROUTES.HUNT_LANDING_PH} component={DuckHuntLanding} />
        <Route path={ROUTES.HUNT_LANDING_KR} component={DuckHuntLanding} />
        <Redirect to={ROUTES.HUNT_LANDING_US} />
    </Switch>
);

const DuckHuntRoutes = (): JSX.Element | null => {
    const { isEnabled: isHuntDisabled, isLoading } = useFeatureFlag('HUNT_DISABLED', { withLoading: true });
    const { isLoading: isThemeLoading } = useHuntTheme();
    const isLeaderboardEnabled = useFeatureFlag('LEADERBOARD_ENABLED');
    const isSkillTreeEnabled = useFeatureFlag('SKILL_TREE_ENABLED');

    if (isLoading || isThemeLoading) {
        return <PageLoader />;
    }

    if (isHuntDisabled) {
        return (
            <Switch>
                <Route path={ROUTES.LANDING_HUNT_LAUNCH} component={DuckHuntLaunchLanding} />
                <Route path={ROUTES.HUNT_LANDING} component={DuckHuntLandingRoutes} />
                <Route path={ROUTES.HUNT} exact component={DuckHuntLandingRedirect} />
                <Route component={UnderConstructionPage} />
            </Switch>
        );
    }

    return (
        <Switch>
            <Route path={ROUTES.LANDING_HUNT_LAUNCH} component={DuckHuntLaunchLanding} />
            <Route path={ROUTES.HUNT_LANDING} component={DuckHuntLandingRoutes} />
            <Route path={ROUTES.HUNT_MARKETPLACE} component={DuckHuntMarketplace} />
            <Route path={ROUTES.HUNT_REWARDS} component={DuckHuntRewards} />
            <Route path={ROUTES.HUNT_GET_EGG} component={DuckHuntGetEgg} />
            {isSkillTreeEnabled && <Route path={ROUTES.HUNT_PROFILE_SKILL_TREE} component={DuckHuntProfileSkills} />}
            <Route path={ROUTES.HUNT_PROFILE_PETS} component={DuckHuntProfilePets} />
            <Route path={ROUTES.HUNT_PROFILE} component={DuckHuntProfile} />
            <Route path={ROUTES.HUNT_NEED_DUCK_MARKETPLACE} component={MarketDucksPage} />
            <Route path={ROUTES.HUNT_NEED_DUCK_MY_DUCKS} component={MyDucksPage} />
            <Route path={ROUTES.HUNT_NEED_DUCK} component={MarketDucksPage} />
            <Route path={ROUTES.HUNT_DUCK}>
                <DuckPage withoutHeader />
            </Route>
            {isLeaderboardEnabled && <Route path={ROUTES.HUNT_LEADERBOARD} component={DuckHuntLeaderboardPage} />}
            <Route path={ROUTES.HUNT_MAP} component={DuckHuntMapPage} />
            <Route path={ROUTES.HUNT} component={DuckHuntLandingRedirect} />
        </Switch>
    );
};

export default DuckHuntRoutes;
