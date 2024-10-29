import { useRecoilValue } from 'recoil';

import { currentBottomDialogAtom } from '../../state';
import BoostersDialog from './BoostersDialog';
import DuckDialog from './DuckDialog';
import EggDialog from './EggDialog';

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
