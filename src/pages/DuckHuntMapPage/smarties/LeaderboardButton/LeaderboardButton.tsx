import React from 'react';

import { ROUTES } from '$/constants';
import { RoundLink } from '$/components/duck-hunt/controls';
import Icon from '$/components/common/Icon';
import ranking from '$/assets/sprite/ranking.svg';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';
import useHuntTheme from '$/hooks/themes/useHuntTheme';

const LeaderboardButton = (): JSX.Element => {
    const isLeaderboardEnabled = useFeatureFlag('LEADERBOARD_ENABLED');
    const { value: theme } = useHuntTheme();

    return (
        <RoundLink
            icon={theme === 'halloween' ? '🧟️' : <Icon item={ranking} />}
            to={ROUTES.HUNT_LEADERBOARD}
            title="Leaderboard"
            disabled={!isLeaderboardEnabled}
        />
    );
};

export default LeaderboardButton;
