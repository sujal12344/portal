import React from 'react';
import { Trans } from 'react-i18next';

import type { IArtefact } from '$shared/types';

import useStakeableDuckHouseHandler from '$/hooks/items/useStakeableDuckHouseHandler';
import useDuckHouseDucks from '$/hooks/items/useDuckHouseDucks';

import ActionButton from './ActionButton';

interface Props {
    artefact: IArtefact;
}

const StakeDuckHouseButton = ({ artefact }: Props): JSX.Element => {
    const { isStaked } = artefact;
    const { data: stakedDucks = [] } = useDuckHouseDucks(
        artefact.assetId,
        artefact.type,
        artefact.isLegacyStaked || false,
    );
    const handler = useStakeableDuckHouseHandler(artefact);

    return (
        <ActionButton color="secondary" onClick={handler} disabled={isStaked && stakedDucks.length > 0}>
            {isStaked ? <Trans i18nKey="artefact.deactivate" /> : <Trans i18nKey="artefact.activate" />}
        </ActionButton>
    );
};

export default StakeDuckHouseButton;
