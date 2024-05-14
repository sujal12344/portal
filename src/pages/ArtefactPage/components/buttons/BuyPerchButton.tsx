import React from 'react';
import { Trans } from 'react-i18next';
import { useSetRecoilState } from 'recoil';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { perchListModalTypeAtom } from '../../state/modals';
import { PERCH_LIST_MODAL_TYPE } from '../../constants';
import ActionButton from './ActionButton';

const BuyPerchButton = (): JSX.Element => {
    const setModalVisibility = useSetRecoilState(perchListModalTypeAtom);

    const handler = useEffectiveCallback(() => setModalVisibility(PERCH_LIST_MODAL_TYPE.SELECT_PERCH_TO_BUY));

    return (
        <ActionButton color="primary" onClick={handler}>
            <Trans i18nKey="artefact.buy_perch" />
        </ActionButton>
    );
};

export default BuyPerchButton;
