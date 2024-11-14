import { useSetRecoilState } from 'recoil';

import energySocket from '$/assets/svg/energy-socket.svg';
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
            icon={theme === 'halloween' ? '🕯️' : <img src={energySocket} alt="Energy Socket" />}
            onClick={onClick}
            title="Boosters"
            disabled={!totalCount}
        />
    );
};

export default BoosterButton;
