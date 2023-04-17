import React from 'react';

import { MapMarker } from '$/components/Map';

interface Props {
    own?: boolean;
    latitude: number;
    longitude: number;
    onClick?: () => void;
    onClose?: () => void;
}

const anchor = { x: 25, y: 24 };

const goldenPumpkin = '/static/img/hunt/pumpkin/golden.png';
const otherPumpkin = '/static/img/hunt/pumpkin/purple.png';

const PumpkinEgg = ({ own, latitude, longitude, onClick, onClose }: Props): JSX.Element => (
    <MapMarker
        latitude={latitude}
        longitude={longitude}
        iconUrl={own ? goldenPumpkin : otherPumpkin}
        anchor={anchor}
        onSelect={onClick}
        onDeselect={onClose}
        height={47}
        width={50}
        clickable
    />
);

export default PumpkinEgg;
