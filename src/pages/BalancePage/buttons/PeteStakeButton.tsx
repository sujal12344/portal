import { useCallback } from 'react';
import { useSetRecoilState } from 'recoil';

import ActionButton from './ActionButton';
import { isPeteStakeAtom, isPeteStakeModalOpenAtom } from '../state';

interface Props {
    isStake: boolean;
}

const PeteStakeButton = ({ isStake }: Props): JSX.Element => {
    const changeModalVisibility = useSetRecoilState(isPeteStakeModalOpenAtom(1));
    const isPeteStake = useSetRecoilState(isPeteStakeAtom(1));
    const openModal = useCallback(() => {
        changeModalVisibility(true);
        if (isStake) isPeteStake(true);
    }, [changeModalVisibility, isPeteStake, isStake]);
    const title = `balance.buttons.${isStake ? 'stake' : 'unstake'}`;
    return <ActionButton title={title} onClick={openModal} />;
};

export default PeteStakeButton;
