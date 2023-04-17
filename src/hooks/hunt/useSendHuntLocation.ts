import useWebSocketHuntService from '$/hooks/useWebSocketHuntService';
import { useInterval } from '$/hooks/timers';
import useCurrentGeolocation from '$/hooks/useCurrentGeolocation';
import useAuth from '$/hooks/useAuth';
import useAppConfig from '$/hooks/useAppConfig';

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
