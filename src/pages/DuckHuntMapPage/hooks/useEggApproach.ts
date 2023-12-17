import { useEffect } from 'react';
import { useRecoilState, useSetRecoilState } from 'recoil';

import useCurrentGeolocation from '$/hooks/useCurrentGeolocation';
import useWebSocketHuntService from '$/hooks/useWebSocketHuntService';
import useAppConfig from '$/hooks/useAppConfig';
import { calculateDistanceFromCurrentLocation } from '$/browser/geolocation';
import useUserRange from '$/hooks/hunt/useUserRange';

import { eggIsNearAtom, nearestEggAtom } from '../state';

const useEggApproach = (): void => {
    const setEggIsNear = useSetRecoilState(eggIsNearAtom);
    const [nearestEgg, setNearestEgg] = useRecoilState(nearestEggAtom);
    const currentLocation = useCurrentGeolocation();
    const { eggs } = useWebSocketHuntService();
    const range = useUserRange();
    const locationConfig = useAppConfig('DUCK_HUNT', 'LOCATION_APPROXIMATION');
    const approximation = range.data?.range || locationConfig;

    useEffect(() => {
        if (nearestEgg || currentLocation.status !== 'active') {
            return;
        }

        const foundEgg = eggs.find((egg) => {
            const [longitude, latitude] = egg.location;
            const { distance } = calculateDistanceFromCurrentLocation(currentLocation, {
                lat: latitude,
                lng: longitude,
            });

            return distance < approximation;
        });

        if (foundEgg) {
            setEggIsNear(true);
            setNearestEgg(foundEgg);
        } else {
            setEggIsNear(false);
            setNearestEgg(null);
        }
    }, [nearestEgg, eggs, currentLocation, approximation, setEggIsNear, setNearestEgg]);
};

export default useEggApproach;
