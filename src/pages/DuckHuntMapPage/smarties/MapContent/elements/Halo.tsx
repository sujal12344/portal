import React, { ReactNode } from 'react';

import { MapCircle } from '$/components/Map';
import useHuntTheme from '$/hooks/themes/useHuntTheme';

interface Props {
    latitude: number;
    longitude: number;
    radius: number;
    children?: ReactNode | ReactNode[];
}

const Halo = ({ longitude, latitude, radius, children }: Props): JSX.Element => {
    const { value: theme } = useHuntTheme();

    return (
        <MapCircle
            latitude={latitude}
            longitude={longitude}
            radius={radius}
            fillColor={theme === 'halloween' ? '#f9922f' : '#ffd346'}
            fillOpacity={0.1}
            strokeWeight={0}
        >
            {children}
        </MapCircle>
    );
};

export default Halo;
