import { noop } from '$shared/utils';

import { RoundButton } from '$/components/duck-hunt/controls';
import useHuntTheme from '$/hooks/themes/useHuntTheme';

const energySocket = '/svg/energy-socket.svg';
const RechargeButton = (): JSX.Element => {
    const { value: theme } = useHuntTheme();

    return (
        <RoundButton
            icon={theme === 'halloween' ? '🕯️' : <img src={energySocket} alt="Energy Socket" />}
            onClick={noop}
            title="Recharge"
            disabled
        />
    );
};

export default RechargeButton;
