import { useRecoilState, useSetRecoilState } from 'recoil';

import BottomDialog from '$/components/duck-hunt/BottomDialog';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useHuntBoosters from '$/hooks/hunt/useHuntBoosters';
import { BoosterType } from '$/types/hunt';
import BottomDialogButton from '$/components/duck-hunt/BottomDialogButton';
import useActivateBooster from '$/hooks/hunt/useActivateBooster';

import { activeBoosterSelectedAtom, currentBottomDialogAtom } from '../../state';
import BoosterItem from '../../components/BoosterItem';

const BoostersDialogContent = () => {
    const [activeBooster, setActiveBooster] = useRecoilState(activeBoosterSelectedAtom);
    const onBoosterClick = useEffectiveCallback((type) => {
        setActiveBooster(type);
    });
    const { boosters } = useHuntBoosters();
    const { mutate } = useActivateBooster();

    const onBoosterUse = useEffectiveCallback(() => {
        if (activeBooster) {
            mutate({ boosterType: activeBooster });
        }
    });

    return (
        <>
            {Object.entries(boosters).map(([type, count]) => (
                <BoosterItem
                    isActive={activeBooster === type}
                    key={type}
                    type={type as BoosterType}
                    onClick={onBoosterClick}
                    count={count}
                />
            ))}
            <BottomDialogButton title="Use Booster" disabled={!activeBooster} onClick={onBoosterUse} />
        </>
    );
};

const BoostersDialog = (): JSX.Element | null => {
    const setCurrentBottomDialog = useSetRecoilState(currentBottomDialogAtom);
    const setActiveBooster = useSetRecoilState(activeBoosterSelectedAtom);
    const close = useEffectiveCallback(() => {
        setCurrentBottomDialog(null);
        setActiveBooster(null);
    });

    return (
        <BottomDialog title="Boosters" onClose={close}>
            <BoostersDialogContent />
        </BottomDialog>
    );
};

export default BoostersDialog;
