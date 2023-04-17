import useCurrentGeolocation from '$/hooks/useCurrentGeolocation';

import SwitchOnGeolocationLink from '../SwitchOnGeolocationLink';
import ShowDucksButton from '../ShowDucksButton';
import StartARButton from '../StartARButton';
import RechargeButton from '../RechargeButton';
import LeaderboardButton from '../LeaderboardButton';
import TasksButton from '../TasksButton';
import classes from './MapFooter.module.css';

const MapFooter = (): JSX.Element | null => {
    const { status } = useCurrentGeolocation();

    if (status === 'disabled') {
        return <SwitchOnGeolocationLink />;
    }

    return (
        <div className={classes.mapFooter}>
            <ShowDucksButton />
            <RechargeButton />
            <StartARButton />
            <LeaderboardButton />
            <TasksButton />
        </div>
    );
};

export default MapFooter;
