import useFeatureFlag from '$/hooks/features/useFeatureFlag';
import useCurrentGeolocation from '$/hooks/useCurrentGeolocation';

import BoosterButton from '../BoosterButton';
import LeaderboardButton from '../LeaderboardButton';
import RechargeButton from '../RechargeButton';
import ShowDucksButton from '../ShowDucksButton';
import StartARButton from '../StartARButton';
import SwitchOnGeolocationLink from '../SwitchOnGeolocationLink';
import TasksButton from '../TasksButton';
import classes from './MapFooter.module.css';

const MapFooter = (): JSX.Element | null => {
    const { status } = useCurrentGeolocation();
    const isBoostersEnabled = useFeatureFlag('BOOSTERS_ENABLED');

    if (status === 'disabled') {
        return <SwitchOnGeolocationLink />;
    }

    return (
        <>
            <div className={classes.rightButtons}>
                <LeaderboardButton />
                <TasksButton />
            </div>
            <div className={classes.mapFooter}>
                <ShowDucksButton />
                {isBoostersEnabled ? <BoosterButton /> : <RechargeButton />}
                <StartARButton />
                <div className={classes.desktopOnly}>
                    <LeaderboardButton />
                    <TasksButton />
                </div>
            </div>
        </>
    );
};

export default MapFooter;
