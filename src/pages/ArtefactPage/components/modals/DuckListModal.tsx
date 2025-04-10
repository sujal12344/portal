import { useRecoilValue } from 'recoil';

import { ARTEFACT_LIST_MODAL_TYPE, DUCK_LIST_MODAL_TYPE } from '../../constants';
import { duckListModalTypeAtom } from '../../state/modals';
import SelectArtefactToCopyModal from './SelectArtefactToCopyModal';
import SelectDuckForDuckhouseModal from './SelectDuckForDuckhouseModal';
import SelectAnimalModal from './SelectAnimalModal';

const DuckListModal = (): JSX.Element | null => {
    const currentModelType = useRecoilValue(duckListModalTypeAtom);

    if (currentModelType === DUCK_LIST_MODAL_TYPE.SELECT_DUCK_FOR_DUCKHOUSE) {
        return <SelectDuckForDuckhouseModal />;
    }

    if (
        currentModelType === DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_DRESS ||
        currentModelType === DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_COPY ||
        currentModelType === DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_POTION
    ) {
        return <SelectAnimalModal />;
    }

    if (currentModelType === ARTEFACT_LIST_MODAL_TYPE.SELECT_ARTEFACT_TO_COPY) {
        return <SelectArtefactToCopyModal />;
    }

    return null;
};

export default DuckListModal;
