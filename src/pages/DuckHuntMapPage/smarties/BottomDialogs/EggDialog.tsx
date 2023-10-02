import React from 'react';
import { useSetRecoilState } from 'recoil';

import { RopeStatusEnum } from '$shared/types/hunt';

import Timer, { TimeFormatsEnum } from '$/components/common/Timer';
import BottomDialog from '$/components/duck-hunt/BottomDialog';
import BottomDialogRow from '$/components/duck-hunt/BottomDialogRow';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useDistanceFromUser from '$/hooks/geolocations/useDistanceFromUser';
import BottomDialogButton from '$/components/duck-hunt/BottomDialogButton';
import useRopeEgg from '$/hooks/hunt/useRopeEgg';
import useSelectedEgg from '$/hooks/hunt/useSelectedEgg';

import { currentBottomDialogAtom } from '../../state';

const EggDialogContent = () => {
    const [selectedEgg] = useSelectedEgg();
    const { validTill, location: [lng, lat] = [0, 0] } = selectedEgg ?? {};
    const { distance } = useDistanceFromUser({ lng, lat });
    const { ropeEgg, isRopeEnabled, ropeStatus, ropePrice } = useRopeEgg();

    return (
        <>
            <BottomDialogRow
                name="Disappears in"
                value={<Timer format={TimeFormatsEnum.HH_MM_SS} deadline={validTill} />}
            />
            <BottomDialogRow name="Distance" value={`~${Math.round(distance)}m`} />
            {isRopeEnabled && ropeStatus === RopeStatusEnum.Available && (
                <BottomDialogButton title={`Rope for ${ropePrice} $EGG`} onClick={ropeEgg} />
            )}
            {isRopeEnabled && ropeStatus === RopeStatusEnum.ComeCloserToRope && (
                <BottomDialogButton title="Come closer to rope" disabled />
            )}
        </>
    );
};

const EggDialog = (): JSX.Element | null => {
    const setCurrentBottomDialog = useSetRecoilState(currentBottomDialogAtom);
    const [selectedEgg, setSelectedEggId] = useSelectedEgg();
    const close = useEffectiveCallback(() => {
        setCurrentBottomDialog(null);
        setSelectedEggId(null);
    });

    if (!selectedEgg) {
        return null;
    }

    const { own, isFromRentalDuck, farm } = selectedEgg;

    if (!own) {
        return (
            <BottomDialog
                title="Someone’s Egg"
                subtitle={farm ? `From '${farm.title}' Collective Farm` : ''}
                onClose={close}
            >
                <EggDialogContent />
            </BottomDialog>
        );
    }

    return (
        <BottomDialog title="Your Egg" subtitle={isFromRentalDuck ? 'From Rental Duck' : ''} onClose={close}>
            <EggDialogContent />
        </BottomDialog>
    );
};

export default EggDialog;
