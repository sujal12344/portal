import React from 'react';

import { MapMarker } from '$/components/Map';

interface Props {
    own?: boolean;
    latitude: number;
    longitude: number;
    onClick?: () => void;
    onClose?: () => void;
}

const eggShape = {
    coords: [
        ...[20, 1],
        ...[30, 5],
        ...[38, 20],
        ...[38, 33],
        ...[34, 41],
        ...[28, 46],
        ...[13, 46],
        ...[7, 41],
        ...[3, 33],
        ...[3, 20],
        ...[10, 5],
    ],
    type: 'poly' as const,
};

const anchor = { x: 20, y: 30 };

const goldenEgg = '/static/img/hunt/egg/golden.png';
const otherEgg = '/static/img/hunt/egg/purple.png';

const Egg = ({ own, latitude, longitude, onClick, onClose }: Props): JSX.Element => (
    <MapMarker
        latitude={latitude}
        longitude={longitude}
        iconUrl={own ? goldenEgg : otherEgg}
        shape={eggShape}
        anchor={anchor}
        onSelect={onClick}
        onDeselect={onClose}
        clickable
    />
);

export default Egg;
