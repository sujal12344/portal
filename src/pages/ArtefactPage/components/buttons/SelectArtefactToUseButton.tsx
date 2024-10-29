import { Trans } from 'react-i18next';
import { useRecoilState } from 'recoil';

import { ARTEFACT_LIST_MODAL_TYPE } from '../../constants';
import { duckListModalTypeAtom } from '../../state/modals';
import ActionButton from './ActionButton';

const SelectArtefactToUseButton = (): JSX.Element => {
    const [, setCurrentModelType] = useRecoilState(duckListModalTypeAtom);
    return (
        <ActionButton
            color="secondary"
            onClick={() => setCurrentModelType(ARTEFACT_LIST_MODAL_TYPE.SELECT_ARTEFACT_TO_COPY)}
        >
            <Trans i18nKey="artefact.modal.select_artefact_to_use.title" />
        </ActionButton>
    );
};

export default SelectArtefactToUseButton;
