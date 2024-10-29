import { useInterval } from '$/hooks/timers';
import useAppConfig from '$/hooks/useAppConfig';
import useAuth from '$/hooks/useAuth';
import useCurrentGeolocation from '$/hooks/useCurrentGeolocation';
import useWebSocketHuntService from '$/hooks/useWebSocketHuntService';

const useSendHuntLocation = (): void => {
    const { signature, userAddress } = useAuth();
    const { service } = useWebSocketHuntService();
    const {
        status,
        coords: { longitude, latitude },
    } = useCurrentGeolocation();
    const interval = useAppConfig('DUCK_HUNT', 'SEND_LOCATION_INTERVAL');

    useInterval(() => {
        if (status !== 'active') {
            return;
        }
        service?.sendLocation({ location: { lng: longitude, lat: latitude }, signature, address: userAddress });
    }, interval);
};

export default useSendHuntLocation;
