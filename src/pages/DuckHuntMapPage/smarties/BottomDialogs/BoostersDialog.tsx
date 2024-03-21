import { useRecoilState, useSetRecoilState } from 'recoil';

import BottomDialog from '$/components/duck-hunt/BottomDialog';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useHuntBoosters from '$/hooks/hunt/useHuntBoosters';
import { BoosterType } from '$/types/hunt';
import BottomDialogButton from '$/components/duck-hunt/BottomDialogButton';
import useActivateBooster from '$/hooks/hunt/useActivateBooster';

import styles from './BoostersDialog.module.css';
import { activeBoosterSelectedAtom, currentBottomDialogAtom } from '../../state';
import BoosterItem from '../../components/BoosterItem';

const BoostersDialogContent = () => {
    const [activeBooster, setActiveBooster] = useRecoilState(activeBoosterSelectedAtom);
    const onBoosterClick = useEffectiveCallback((type) => {
        setActiveBooster(type);
    });
    const { boosters, boostersArray } = useHuntBoosters();
    const { activateBooster } = useActivateBooster();

    const onBoosterUse = useEffectiveCallback(() => {
        if (activeBooster) {
            const booster = boostersArray.find((booster) => booster.name === activeBooster);
            if (!booster) {
                return;
            }
            activateBooster(booster.assetId);
        }
    });

    return (
        <>
            <div className={styles.root}>
                {Object.entries(boosters).map(([type, count]) => (
                    <BoosterItem
                        isActive={activeBooster === type}
                        key={type}
                        type={type as BoosterType}
                        onClick={onBoosterClick}
                        count={count}
                    />
                ))}
            </div>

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
