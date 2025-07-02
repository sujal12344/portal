import { ReactNode, useEffect, useMemo, useState } from 'react';

import { subscribeToGeolocation } from '$/browser/geolocation';
import { CurrentGeolocationProvider } from '$/hooks/useCurrentGeolocation';
import type { UserGeolocation } from '$/types';

interface Props {
    children: ReactNode | ReactNode[];
}

function createGeolocationCoordinates(data: Omit<GeolocationCoordinates, 'toJSON'>): GeolocationCoordinates {
    return {
        ...data,
        toJSON() {
            return { ...data };
        },
    };
}

export const GeolocationProvider = ({ children }: Props): JSX.Element => {
    const [status, setStatus] = useState<'inactive' | 'active' | 'disabled'>('inactive');

    const [{ altitudeAccuracy, altitude, accuracy, latitude, speed, heading, longitude }, setCurrentLocation] =
        useState<GeolocationCoordinates>(
            createGeolocationCoordinates({
                latitude: 0,
                longitude: 0,
                accuracy: Infinity,
                altitude: null,
                altitudeAccuracy: null,
                heading: null,
                speed: null,
            }),
        );

    const userGeolocation = useMemo(
        (): UserGeolocation => ({
            coords: createGeolocationCoordinates({
                latitude,
                longitude,
                accuracy,
                altitude,
                altitudeAccuracy,
                heading,
                speed,
            }),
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
