import React from 'react';
import { useRecoilValue, useSetRecoilState } from 'recoil';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { useHuntUserSettings } from '$/hooks/hunt/hunt-user-settings';
import Map from '$/components/Map';
import { BoosterType } from '$/types/hunt';

import SideControls from '../SideControls';
import { Ducks, EggMarkers, UserArrowMarker } from './elements';
import { activeBoosterSelectedAtom, mapLoadedAtom } from '../../state';
import SnowballEffect from './elements/SnowballEffect';

const MapContent = (): JSX.Element => {
    const { data: { showMyDucks } = {} } = useHuntUserSettings();
    const activeBooster = useRecoilValue(activeBoosterSelectedAtom);

    const setMapLoaded = useSetRecoilState(mapLoadedAtom);

    const handleMapLoaded = useEffectiveCallback(() => {
        setMapLoaded(true);
    });

    return (
        <Map fullHeight onLoaded={handleMapLoaded}>
            {showMyDucks && <Ducks />}
            {activeBooster === BoosterType.Snowball && <SnowballEffect />}
            <EggMarkers />
            <UserArrowMarker />
            <SideControls />
        </Map>
    );
};

export default MapContent;
