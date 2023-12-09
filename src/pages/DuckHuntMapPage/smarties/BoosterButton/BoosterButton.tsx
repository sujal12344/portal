import { useSetRecoilState } from 'recoil';

import useHuntTheme from '$/hooks/themes/useHuntTheme';
import { RoundButton } from '$/components/duck-hunt/controls';
import Icon from '$/components/common/Icon';
import energySocket from '$/assets/sprite/energy-socket.svg';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { currentBottomDialogAtom } from '../../state';

const BoosterButton = (): JSX.Element => {
    const { value: theme } = useHuntTheme();

    const setCurrentBottomDialog = useSetRecoilState(currentBottomDialogAtom);

    const onClick = useEffectiveCallback(() => {
        setCurrentBottomDialog('boosters');
    });

    return (
        <RoundButton
            icon={theme === 'halloween' ? '🕯️' : <Icon item={energySocket} />}
            onClick={onClick}
            title="Boosters"
        />
    );
};

export default BoosterButton;
