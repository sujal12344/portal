import ranking from '$/assets/svg/ranking.svg';
import { RoundLink } from '$/components/duck-hunt/controls';
import { ROUTES } from '$/constants';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';
import useHuntTheme from '$/hooks/themes/useHuntTheme';

const LeaderboardButton = (): JSX.Element => {
    const isLeaderboardEnabled = useFeatureFlag('LEADERBOARD_ENABLED');
    const { value: theme } = useHuntTheme();

    return (
        <RoundLink
            icon={theme === 'halloween' ? '🧟️' : <img src={ranking} alt="Ranking" />}
            to={ROUTES.HUNT_LEADERBOARD}
            title="Leaderboard"
            disabled={!isLeaderboardEnabled}
        />
    );
};

export default LeaderboardButton;
