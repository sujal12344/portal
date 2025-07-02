import { createContext, useContext } from 'react';

import type { UserGeolocation } from '$/types';

const Context = createContext<UserGeolocation>({
    coords: {
        longitude: 0,
        latitude: 0,
        accuracy: Infinity,
        speed: null,
        heading: null,
        altitude: null,
        altitudeAccuracy: null,
        toJSON() {
            return {
                longitude: this.longitude,
                latitude: this.latitude,
                accuracy: this.accuracy,
                speed: this.speed,
                heading: this.heading,
                altitude: this.altitude,
                altitudeAccuracy: this.altitudeAccuracy,
            };
        },
    },
    status: 'inactive',
});

const useCurrentGeolocation = (): UserGeolocation => useContext(Context);

export const CurrentGeolocationProvider = Context.Provider;

export default useCurrentGeolocation;
