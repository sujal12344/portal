import minusImg from '$/assets/sprite/minus.svg';
import plusImg from '$/assets/sprite/plus.svg';
import sendImg from '$/assets/sprite/send-one.svg';
import { useMapContext } from '$/components/Map/MapProvider';
import Icon from '$/components/common/Icon';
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
            <RoundButton icon={<Icon item={plusImg} />} onClick={zoomIn} />
            <RoundButton icon={<Icon item={minusImg} />} onClick={zoomOut} />
            <RoundButton icon={<Icon item={sendImg} />} onClick={center} />
        </div>
    );
};

export default SideControls;
