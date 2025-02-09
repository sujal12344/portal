import { Trans } from 'react-i18next';
import { generatePath } from 'react-router';
import { useHistory } from 'react-router-dom';

import type { IArtefact, IArtefactV2 } from '$shared/types';

import { ROUTES } from '$/constants';
import useUsableItemHandler from '$/hooks/items/useUsableItemHandler';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import ActionButton from './ActionButton';

interface Props {
    artefact: IArtefactV2;
}

const UseItemOnAccountButton = ({ artefact }: Props): JSX.Element => {
    const { userAddress } = useAuth();
    const history = useHistory();
    const onUse = useEffectiveCallback(() =>
        history.replace(generatePath(ROUTES.NEW_FARM_ITEMS, { address: userAddress })),
    );
    const use = useUsableItemHandler(artefact, { onUse });

    return (
        <ActionButton color="secondary" onClick={use}>
            <Trans i18nKey="artefact.use" />
        </ActionButton>
    );
};

export default UseItemOnAccountButton;
