import { noop } from '$shared/utils';

import energySocket from '$/assets/sprite/energy-socket.svg';
import Icon from '$/components/common/Icon';
import { RoundButton } from '$/components/duck-hunt/controls';
import useHuntTheme from '$/hooks/themes/useHuntTheme';

const RechargeButton = (): JSX.Element => {
    const { value: theme } = useHuntTheme();

    return (
        <RoundButton
            icon={theme === 'halloween' ? '🕯️' : <Icon item={energySocket} />}
            onClick={noop}
            title="Recharge"
            disabled
        />
    );
};

export default RechargeButton;
