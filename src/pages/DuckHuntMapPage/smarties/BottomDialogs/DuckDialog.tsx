import React from 'react';
import { useRecoilState, useRecoilValue, useSetRecoilState } from 'recoil';

import BottomDialog from '$/components/duck-hunt/BottomDialog';
import BottomDialogRow from '$/components/duck-hunt/BottomDialogRow';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useDistanceFromUser from '$/hooks/geolocations/useDistanceFromUser';

import { selectedDuckAtom, currentBottomDialogAtom } from '../../state';

const DuckDialogContent = () => {
    const { name, currentLocation } = useRecoilValue(selectedDuckAtom) ?? {};
    const lng = currentLocation?.coordinates[0] ?? 0;
    const lat = currentLocation?.coordinates[1] ?? 0;
    const { distance } = useDistanceFromUser({ lng, lat });

    return (
        <>
            <BottomDialogRow name="Genotype" value={name} />
            <BottomDialogRow name="Distance" value={`~${Math.round(distance)}m`} />
            {/* <BottomDialogRow name="Capacity" value="300/300" /> */}
            {/* <BottomDialogRow name="Egg per day" value="3" /> */}
        </>
    );
};

const DuckDialog = (): JSX.Element | null => {
    const setCurrentBottomDialog = useSetRecoilState(currentBottomDialogAtom);
    const [selectedDuck, setSelectedDuck] = useRecoilState(selectedDuckAtom);
    const close = useEffectiveCallback(() => {
        setCurrentBottomDialog(null);
        setSelectedDuck(null);
    });

    if (!selectedDuck) {
        return null;
    }
    const { own } = selectedDuck;

    if (!own) {
        return (
            <BottomDialog title="Someone’s Duck" onClose={close}>
                <DuckDialogContent />
            </BottomDialog>
        );
    }

    return (
        <BottomDialog title="Your Duck" onClose={close}>
            <DuckDialogContent />
        </BottomDialog>
    );
};

export default DuckDialog;
