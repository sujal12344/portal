import { Trans } from 'react-i18next';
import { useSetRecoilState } from 'recoil';

import useDuckHouseDucks from '$/hooks/items/useDuckHouseDucks';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { DUCK_LIST_MODAL_TYPE } from '../../constants';
import { duckListModalTypeAtom } from '../../state/modals';
import maxAmountHouse from '../../utils/maxAmountHouse';
import ActionButton from './ActionButton';
import useAuth from '$/hooks/useAuth';
import { IArtefactV2 } from '$shared/types/items';

interface Props {
    artefact: IArtefactV2;
}

const AddDuckToHouseButton = ({ artefact }: Props): JSX.Element => {
    const setModalVisibility = useSetRecoilState(duckListModalTypeAtom);
    const { userAddress } = useAuth();
    const { data: stakedDucks = [] } = useDuckHouseDucks(artefact.assetId, artefact.name, userAddress);
    const handler = useEffectiveCallback(() => setModalVisibility(DUCK_LIST_MODAL_TYPE.SELECT_DUCK_FOR_DUCKHOUSE));
    const maxAmount = maxAmountHouse(artefact);

    return (
        <ActionButton color="primary" onClick={handler} disabled={stakedDucks?.length >= maxAmount}>
            <Trans i18nKey={`artefact.add-duck-to-${artefact.name}`} />
        </ActionButton>
    );
};

export default AddDuckToHouseButton;
