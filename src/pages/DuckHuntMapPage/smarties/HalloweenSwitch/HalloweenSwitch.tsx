import Button from '$/components/common/Button';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';
import useHuntTheme from '$/hooks/themes/useHuntTheme';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import classes from './HalloweenSwitch.module.css';

const HalloweenSwitch = (): JSX.Element | null => {
    const { value, set } = useHuntTheme();
    const isHalloweenEnabled = useFeatureFlag('HALLOWEEN_ENABLED');

    const handleChange = useEffectiveCallback(async () => {
        await set(value === 'halloween' ? 'default' : 'halloween');
    });

    if (!isHalloweenEnabled) {
        return null;
    }

    return (
        <div className={classes.root}>
            <Button size="small" color="yellow" onClick={handleChange}>
                {value === 'halloween' ? 'Take me to safety' : 'Spooky'}
            </Button>
        </div>
    );
};

export default HalloweenSwitch;
