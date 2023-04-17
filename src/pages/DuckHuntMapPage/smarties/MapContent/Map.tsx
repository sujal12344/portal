import React from 'react';
import { useSetRecoilState } from 'recoil';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { useHuntUserSettings } from '$/hooks/hunt/hunt-user-settings';
import Map from '$/components/Map';

import SideControls from '../SideControls';
import { Ducks, EggMarkers, UserArrowMarker } from './elements';
import { mapLoadedAtom } from '../../state';

const MapContent = (): JSX.Element => {
    const { data: { showMyDucks } = {} } = useHuntUserSettings();
    const setMapLoaded = useSetRecoilState(mapLoadedAtom);

    const handleMapLoaded = useEffectiveCallback(() => {
        setMapLoaded(true);
    });

    return (
        <Map fullHeight onLoaded={handleMapLoaded}>
            {showMyDucks && <Ducks />}
            <EggMarkers />
            <UserArrowMarker />
            <SideControls />
        </Map>
    );
};

export default MapContent;
