import React from 'react';

import { noop } from '$shared/utils';

import useHuntTheme from '$/hooks/themes/useHuntTheme';
import { RoundButton } from '$/components/duck-hunt/controls';
import Icon from '$/components/common/Icon';
import energySocket from '$/assets/sprite/energy-socket.svg';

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
