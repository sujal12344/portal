import { Trans } from 'react-i18next';

import type { IArtefactV2 } from '$shared/types';

import useDuckHouseDucks from '$/hooks/items/useDuckHouseDucks';
import useStakeableDuckHouseHandler from '$/hooks/items/useStakeableDuckHouseHandler';

import ActionButton from './ActionButton';
import useAuth from '$/hooks/useAuth';
import artefactService from '$/services/api/artefact';

interface Props {
    artefact: IArtefactV2;
}

const StakeDuckHouseButton = ({ artefact }: Props): JSX.Element => {
    const { isStaked } = artefact;
    const { userAddress } = useAuth();
    const { data: stakedDucks = [] } = useDuckHouseDucks(artefact.assetId, artefact.name, userAddress);
    const handler = useStakeableDuckHouseHandler(artefact, isStaked);

    return (
        <ActionButton color="secondary" onClick={handler} disabled={isStaked && stakedDucks.length > 0}>
            {isStaked ? <Trans i18nKey="artefact.deactivate" /> : <Trans i18nKey="artefact.activate" />}
        </ActionButton>
    );
};

export default StakeDuckHouseButton;
