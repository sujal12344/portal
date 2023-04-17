import React from 'react';
import { useRecoilValue } from 'recoil';

import { duckListModalTypeAtom } from '../../state/modals';
import SelectDuckForDuckhouseModal from './SelectDuckForDuckhouseModal';

const DuckListModal = (): JSX.Element | null => {
    const currentModelType = useRecoilValue(duckListModalTypeAtom);

    if (currentModelType) {
        return <SelectDuckForDuckhouseModal />;
    }

    return null;
};

export default DuckListModal;
