import useCurrentGeolocation from '$/hooks/useCurrentGeolocation';

import BoosterButton from '../BoosterButton';
import ConfigEggsAmountToShowButton from '../ConfigEggsAmountToShowButton';
import LeaderboardButton from '../LeaderboardButton';
import ShowDucksButton from '../ShowDucksButton';
import StartARButton from '../StartARButton';
import SwitchOnGeolocationLink from '../SwitchOnGeolocationLink';
import TasksButton from '../TasksButton';
import classes from './MapFooter.module.css';

const MapFooter = (): JSX.Element | null => {
    const { status } = useCurrentGeolocation();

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
                <ConfigEggsAmountToShowButton />
                <BoosterButton />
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
