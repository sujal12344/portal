import type { ApproximateDistance, LongLat } from '$/types';
import { calculateDistanceFromCurrentLocation } from '$/browser/geolocation';
import useCurrentGeolocation from '$/hooks/useCurrentGeolocation';

const useDistanceFromUser = (location: LongLat): ApproximateDistance => {
    const currentGeolocation = useCurrentGeolocation();

    return calculateDistanceFromCurrentLocation(currentGeolocation, location);
};

export default useDistanceFromUser;
