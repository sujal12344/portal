import React, { useCallback } from 'react';
import { useSetRecoilState } from 'recoil';

import ActionButton from './ActionButton';
import { isStakeModalOpenAtom } from '../state';

interface Props {
    contract: string;
}

const StakeButton = ({ contract }: Props): JSX.Element => {
    const changeModalVisibility = useSetRecoilState(isStakeModalOpenAtom(contract));
    const openModal = useCallback(() => changeModalVisibility(true), [changeModalVisibility]);

    return <ActionButton title="balance.buttons.stake" onClick={openModal} />;
};

export default StakeButton;
