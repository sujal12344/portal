import { useRecoilValue, useSetRecoilState } from 'recoil';
import { useEffect } from 'react';

import { currentBottomDialogAtom } from '../../state';
import { isBoosterModalOpenAtom, isAnyModalOpenAtom } from '../../state/modals';
import BoostersDialog from './BoostersDialog';
import DuckDialog from './DuckDialog';
import EggDialog from './EggDialog';

const BottomDialogs = (): JSX.Element | null => {
    const currentBottomDialog = useRecoilValue(currentBottomDialogAtom);
    const setIsBoosterModalOpen = useSetRecoilState(isBoosterModalOpenAtom);
    const setAnyModalOpen = useSetRecoilState(isAnyModalOpenAtom);

    useEffect(() => {
        const isOpen = currentBottomDialog !== null;
        setAnyModalOpen(isOpen);

        if (currentBottomDialog === 'boosters') {
            setIsBoosterModalOpen(true);
        } else {
            setIsBoosterModalOpen(false);
        }

        return () => {
            setIsBoosterModalOpen(false);
            setAnyModalOpen(false);
        };
    }, [currentBottomDialog, setIsBoosterModalOpen, setAnyModalOpen]);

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
