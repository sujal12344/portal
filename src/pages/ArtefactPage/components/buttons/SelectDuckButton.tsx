import { Trans } from 'react-i18next';
import { useRecoilState } from 'recoil';

import { ARTEFACT_LIST_MODAL_TYPE, DUCK_LIST_MODAL_TYPE } from '../../constants';
import { duckListModalTypeAtom } from '../../state/modals';
import ActionButton from './ActionButton';

type Props = {
    transKey: string;
    modelType: DUCK_LIST_MODAL_TYPE | ARTEFACT_LIST_MODAL_TYPE;
};

const SelectDuckButton = ({ transKey, modelType }: Props): JSX.Element => {
    const [, setCurrentModelType] = useRecoilState(duckListModalTypeAtom);

    return (
        <ActionButton color="secondary" onClick={() => setCurrentModelType(modelType)}>
            <Trans i18nKey={transKey} />
        </ActionButton>
    );
};

export default SelectDuckButton;
