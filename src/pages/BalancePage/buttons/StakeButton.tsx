import React, { useCallback } from 'react';
import { useSetRecoilState } from 'recoil';

import ActionButton from './ActionButton';
import { isPeteStakeAtom, isStakeModalOpenAtom } from '../state';

interface Props {
    contract: string;
}

const StakeButton = ({ contract }: Props): JSX.Element => {
    const changeModalVisibility = useSetRecoilState(isStakeModalOpenAtom(contract));
    const isPeteStake = useSetRecoilState(isPeteStakeAtom(1));
    const openModal = useCallback(() => {
        changeModalVisibility(true);
        isPeteStake(true);
    }, [changeModalVisibility, isPeteStake]);

    return <ActionButton title="balance.buttons.stake" onClick={openModal} />;
};
export default StakeButton;
