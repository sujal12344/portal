import { calculateDistanceFromCurrentLocation } from '$/browser/geolocation';
import useCurrentGeolocation from '$/hooks/useCurrentGeolocation';
import type { ApproximateDistance, LongLat } from '$/types';

const useDistanceFromUser = (location: LongLat): ApproximateDistance => {
    const currentGeolocation = useCurrentGeolocation();

    return calculateDistanceFromCurrentLocation(currentGeolocation, location);
};

export default useDistanceFromUser;
