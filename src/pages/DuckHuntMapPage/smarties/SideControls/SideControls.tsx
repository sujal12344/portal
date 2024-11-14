import minusImg from '$/assets/svg/minus.svg';
import plusImg from '$/assets/svg/plus.svg';
import sendImg from '$/assets/svg/send-one.svg';
import { useMapContext } from '$/components/Map/MapProvider';
import { RoundButton } from '$/components/duck-hunt/controls';
import useCurrentGeolocation from '$/hooks/useCurrentGeolocation';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import classes from './SideControls.module.css';

const SideControls = (): JSX.Element => {
    const { mapController } = useMapContext();
    const {
        coords: { longitude, latitude },
    } = useCurrentGeolocation();
    const zoomIn = useEffectiveCallback(() => mapController?.zoomIn());
    const zoomOut = useEffectiveCallback(() => mapController?.zoomOut());
    const center = useEffectiveCallback(() => mapController?.center({ lng: longitude, lat: latitude }));

    return (
        <div className={classes.root}>
            <RoundButton icon={<img src={plusImg} alt="plus" />} onClick={zoomIn} />
            <RoundButton icon={<img src={minusImg} alt="minus" />} onClick={zoomOut} />
            <RoundButton icon={<img src={sendImg} alt="send" />} onClick={center} />
        </div>
    );
};

export default SideControls;
