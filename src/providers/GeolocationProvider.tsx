import React, { ReactNode, useEffect, useMemo, useState } from 'react';

import type { UserGeolocation } from '$/types';
import { subscribeToGeolocation } from '$/browser/geolocation';
import { CurrentGeolocationProvider } from '$/hooks/useCurrentGeolocation';

interface Props {
    children: ReactNode | ReactNode[];
}

const GeolocationProvider = ({ children }: Props): JSX.Element => {
    const [status, setStatus] = useState<'inactive' | 'active' | 'disabled'>('inactive');
    const [{ altitudeAccuracy, altitude, accuracy, latitude, speed, heading, longitude }, setCurrentLocation] =
        useState<GeolocationCoordinates>({
            latitude: 0,
            longitude: 0,
            accuracy: Infinity,
            altitude: null,
            altitudeAccuracy: null,
            heading: null,
            speed: null,
        });

    const userGeolocation = useMemo(
        (): UserGeolocation => ({
            coords: { altitudeAccuracy, altitude, accuracy, latitude, speed, heading, longitude },
            status,
        }),
        [status, altitudeAccuracy, altitude, accuracy, latitude, speed, heading, longitude],
    );

    useEffect(
        () =>
            subscribeToGeolocation(
                ({ coords }) => {
                    setCurrentLocation(coords);
                    setStatus('active');
                },
                () => setStatus('disabled'),
            ),
        [],
    );

    return <CurrentGeolocationProvider value={userGeolocation}>{children}</CurrentGeolocationProvider>;
};

export default GeolocationProvider;
