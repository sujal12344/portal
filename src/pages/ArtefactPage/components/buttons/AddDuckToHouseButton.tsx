import React from 'react';
import { Trans } from 'react-i18next';
import { useSetRecoilState } from 'recoil';

import type { IArtefact } from '$shared/types';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { duckHouseService, megaDuckHouseService } from '$/services/api/duck-houses';
import useDuckHouseDucks from '$/hooks/items/useDuckHouseDucks';

import { duckListModalTypeAtom } from '../../state/modals';
import { DUCK_LIST_MODAL_TYPE } from '../../constants';
import ActionButton from './ActionButton';

interface Props {
    artefact: IArtefact;
}

const AddDuckToHouseButton = ({ artefact }: Props): JSX.Element => {
    const setModalVisibility = useSetRecoilState(duckListModalTypeAtom);
    const { data: stakedDucks = [] } = useDuckHouseDucks(artefact.assetId, artefact.type);
    const handler = useEffectiveCallback(() => setModalVisibility(DUCK_LIST_MODAL_TYPE.SELECT_DUCK_FOR_DUCKHOUSE));
    const maxAmount =
        artefact.type === 'ART-HOUSE' ? duckHouseService.getMaxAmount() : megaDuckHouseService.getMaxAmount();

    return (
        <ActionButton color="primary" onClick={handler} disabled={stakedDucks?.length >= maxAmount}>
            <Trans i18nKey="artefact.add-duck-to-house" />
        </ActionButton>
    );
};

export default AddDuckToHouseButton;
