import React, { useCallback } from 'react';
import { useSetRecoilState } from 'recoil';

import { isUnlockModalOpenAtom } from '../state';
import ActionButton from './ActionButton';

interface Props {
    contract: string;
}

const UnlockButton = ({ contract }: Props): JSX.Element => {
    const changeModalVisibility = useSetRecoilState(isUnlockModalOpenAtom(contract));
    const openModal = useCallback(() => changeModalVisibility(true), [changeModalVisibility]);

    return <ActionButton title="balance.buttons.unlock" onClick={openModal} />;
};

export default UnlockButton;
