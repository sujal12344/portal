import { MapCircle } from '$/components/Map';
import useCurrentGeolocation from '$/hooks/useCurrentGeolocation';

const SnowballEffect = (): JSX.Element => {
    const {
        coords: { latitude, longitude },
    } = useCurrentGeolocation();

    return (
        <MapCircle
            latitude={latitude}
            longitude={longitude}
            radius={5000} // 5km
            fillColor="white"
            fillOpacity={0.5}
            strokeWeight={1}
            strokeColor="silver"
        />
    );
};

export default SnowballEffect;
