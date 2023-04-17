import React from 'react';
import { useRecoilValue } from 'recoil';

import { MapMarker } from '$/components/Map';
import useCurrentGeolocation from '$/hooks/useCurrentGeolocation';
import useHuntTheme from '$/hooks/themes/useHuntTheme';
import { selectedDuckAtom } from '$/pages/DuckHuntMapPage/state';

import Halo from './Halo';

const path = `M 45 7
Q 47 4, 50 4
Q 53 4, 55 7
L 93 88
Q 95.5 96, 85 96
L 78 96
Q 55 95, 54 75
Q 53.6 71.3 50 71.3
Q 46.1 71.7 46 75
Q 45 95, 28 96
L 15 96
Q 4.5 96, 7 88
z`;

const center = { x: 50, y: 50 };

const UserArrow = (): JSX.Element => {
    const {
        coords: { latitude, longitude, heading, accuracy },
    } = useCurrentGeolocation();
    const { value: theme } = useHuntTheme();
    const selectedDuck = useRecoilValue(selectedDuckAtom);

    return (
        <Halo latitude={latitude} longitude={longitude} radius={selectedDuck?.currentDistance ?? accuracy}>
            <MapMarker
                latitude={latitude}
                longitude={longitude}
                fillColor={theme === 'halloween' ? '#f9922f' : '#ffd346'}
                anchor={center}
                iconPath={path}
                iconRotation={heading}
                iconScale={0.3}
            />
        </Halo>
    );
};

export default UserArrow;
