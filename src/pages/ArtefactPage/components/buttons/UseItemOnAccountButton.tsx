import React from 'react';
import { Trans } from 'react-i18next';
import { useHistory } from 'react-router-dom';
import { generatePath } from 'react-router';

import type { IArtefact } from '$shared/types';

import { ROUTES } from '$/constants';
import useUsableItemHandler from '$/hooks/items/useUsableItemHandler';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useAuth from '$/hooks/useAuth';

import ActionButton from './ActionButton';

interface Props {
    artefact: IArtefact;
}

const UseItemOnAccountButton = ({ artefact }: Props): JSX.Element => {
    const { userAddress } = useAuth();
    const history = useHistory();
    const onUse = useEffectiveCallback(() =>
        history.replace(generatePath(ROUTES.FARM, { address: userAddress, tab: 'items' })),
    );
    const use = useUsableItemHandler(artefact, { onUse });

    return (
        <ActionButton color="secondary" onClick={use}>
            <Trans i18nKey="artefact.use" />
        </ActionButton>
    );
};

export default UseItemOnAccountButton;
