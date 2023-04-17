import React, { useMemo } from 'react';
import { useSetRecoilState } from 'recoil';

import type { HuntDuck } from '$shared/types';
import { split } from '$shared/utils';
import { Worlds } from '$shared/enums';

import { MapMarker } from '$/components/Map';
import ducksService from '$/services/api/ducks';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { selectedDuckAtom, currentBottomDialogAtom } from '../../../state';

interface Props {
    duck: HuntDuck;
}

const Duck = ({ duck }: Props): JSX.Element => {
    const {
        name,
        own,
        currentLocation: {
            coordinates: [longitude, latitude],
        },
    } = duck;
    const setSelectedDuck = useSetRecoilState(selectedDuckAtom);
    const setCurrentBottomDialog = useSetRecoilState(currentBottomDialogAtom);
    const gene = useMemo(() => split(name, '-')[1], [name]);
    const icon = useMemo(
        () => ducksService.getImageByGenotype(gene, { world: Worlds.Hunt, grayscale: !own }),
        [gene, own],
    );

    const selectDuck = useEffectiveCallback(() => {
        setSelectedDuck(duck);
        setCurrentBottomDialog('duck');
    });

    const deselectDuck = useEffectiveCallback(() => {
        setCurrentBottomDialog(null);
        setSelectedDuck(null);
    });

    return (
        <MapMarker
            latitude={latitude}
            longitude={longitude}
            iconUrl={icon}
            height={50}
            width={50}
            onSelect={selectDuck}
            onDeselect={deselectDuck}
            clickable
        />
    );
};

export default Duck;
