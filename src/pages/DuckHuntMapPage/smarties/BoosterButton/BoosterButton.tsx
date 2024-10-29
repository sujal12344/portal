import { useSetRecoilState } from 'recoil';

import energySocket from '$/assets/sprite/energy-socket.svg';
import Icon from '$/components/common/Icon';
import { RoundButton } from '$/components/duck-hunt/controls';
import useHuntBoosters from '$/hooks/hunt/useHuntBoosters';
import useHuntTheme from '$/hooks/themes/useHuntTheme';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { currentBottomDialogAtom } from '../../state';

const BoosterButton = (): JSX.Element => {
    const { value: theme } = useHuntTheme();

    const setCurrentBottomDialog = useSetRecoilState(currentBottomDialogAtom);

    const onClick = useEffectiveCallback(() => {
        setCurrentBottomDialog('boosters');
    });

    const { totalCount } = useHuntBoosters();

    return (
        <RoundButton
            icon={theme === 'halloween' ? '🕯️' : <Icon item={energySocket} />}
            onClick={onClick}
            title="Boosters"
            disabled={!totalCount}
        />
    );
};

export default BoosterButton;
