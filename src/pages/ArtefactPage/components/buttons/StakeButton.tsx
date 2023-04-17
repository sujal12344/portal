import React from 'react';
import { Trans } from 'react-i18next';

import type { IArtefact } from '$shared/types';

import useStakeableItemHandler from '$/hooks/items/useStakeableItemHandler';

import ActionButton from './ActionButton';

interface Props {
    artefact: IArtefact;
}

const StakeButton = ({ artefact }: Props): JSX.Element | null => {
    const { isStaked } = artefact;
    const handler = useStakeableItemHandler(artefact);

    if (artefact.type === 'ART-XSOCK' && isStaked) {
        return null;
    }

    return (
        <ActionButton color="secondary" onClick={handler}>
            {isStaked ? <Trans i18nKey="artefact.deactivate" /> : <Trans i18nKey="artefact.activate" />}
        </ActionButton>
    );
};

export default StakeButton;
