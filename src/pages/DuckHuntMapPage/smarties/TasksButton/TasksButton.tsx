import { noop } from '$shared/utils';

import goldMedal from '$/assets/sprite/gold-medal.svg';
import Icon from '$/components/common/Icon';
import { RoundButton } from '$/components/duck-hunt/controls';
import useHuntTheme from '$/hooks/themes/useHuntTheme';

const TasksButton = (): JSX.Element => {
    const { value: theme } = useHuntTheme();

    return (
        <RoundButton
            icon={theme === 'halloween' ? '🔮' : <Icon item={goldMedal} />}
            onClick={noop}
            title="Tasks"
            disabled
        />
    );
};

export default TasksButton;
