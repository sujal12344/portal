import useCurrentGeolocation from '$/hooks/useCurrentGeolocation';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';

import SwitchOnGeolocationLink from '../SwitchOnGeolocationLink';
import ShowDucksButton from '../ShowDucksButton';
import StartARButton from '../StartARButton';
import RechargeButton from '../RechargeButton';
import LeaderboardButton from '../LeaderboardButton';
import TasksButton from '../TasksButton';
import classes from './MapFooter.module.css';
import BoosterButton from '../BoosterButton';

const MapFooter = (): JSX.Element | null => {
    const { status } = useCurrentGeolocation();
    const isBoostersEnabled = useFeatureFlag('BOOSTERS_ENABLED');

    if (status === 'disabled') {
        return <SwitchOnGeolocationLink />;
    }

    return (
        <div className={classes.mapFooter}>
            <ShowDucksButton />
            {isBoostersEnabled ? <BoosterButton /> : <RechargeButton />}
            <StartARButton />
            <LeaderboardButton />
            <TasksButton />
        </div>
    );
};

export default MapFooter;
