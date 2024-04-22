import React from 'react';
import { Trans } from 'react-i18next';
import { useSetRecoilState } from 'recoil';

import type { IArtefact } from '$shared/types';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useDuckHouseDucks from '$/hooks/items/useDuckHouseDucks';

import { duckListModalTypeAtom } from '../../state/modals';
import { DUCK_LIST_MODAL_TYPE } from '../../constants';
import ActionButton from './ActionButton';
import maxAmountHouse from '../../utils/maxAmountHouse';

interface Props {
    artefact: IArtefact;
}

const AddDuckToHouseButton = ({ artefact }: Props): JSX.Element => {
    const setModalVisibility = useSetRecoilState(duckListModalTypeAtom);
    const { data: stakedDucks = [] } = useDuckHouseDucks(
        artefact.assetId,
        artefact.type,
        artefact.isLegacyStaked || false,
    );
    const handler = useEffectiveCallback(() => setModalVisibility(DUCK_LIST_MODAL_TYPE.SELECT_DUCK_FOR_DUCKHOUSE));
    const maxAmount = maxAmountHouse(artefact);

    return (
        <ActionButton color="primary" onClick={handler} disabled={stakedDucks?.length >= maxAmount}>
            <Trans i18nKey="artefact.add-duck-to-house" />
        </ActionButton>
    );
};

export default AddDuckToHouseButton;
