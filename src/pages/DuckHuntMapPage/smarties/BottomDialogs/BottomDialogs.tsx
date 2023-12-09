import React from 'react';
import { useRecoilValue } from 'recoil';

import { currentBottomDialogAtom } from '../../state';
import EggDialog from './EggDialog';
import DuckDialog from './DuckDialog';
import BoostersDialog from './BoostersDialog';

const BottomDialogs = (): JSX.Element | null => {
    const currentBottomDialog = useRecoilValue(currentBottomDialogAtom);

    if (currentBottomDialog === 'egg') {
        return <EggDialog />;
    }

    if (currentBottomDialog === 'duck') {
        return <DuckDialog />;
    }

    if (currentBottomDialog === 'boosters') {
        return <BoostersDialog />;
    }

    return null;
};

export default BottomDialogs;
