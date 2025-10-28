import { noop } from '$shared/utils';

import { RoundButton } from '$/components/duck-hunt/controls';
import useHuntTheme from '$/hooks/themes/useHuntTheme';

const goldMedal = '/svg/gold-medal.svg';
const TasksButton = (): JSX.Element => {
    const { value: theme } = useHuntTheme();

    return (
        <RoundButton
            icon={theme === 'halloween' ? '🔮' : <img src={goldMedal} alt="Gold Medal" />}
            onClick={noop}
            title="Tasks"
            disabled
        />
    );
};

export default TasksButton;
