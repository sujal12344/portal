import React from 'react';

import { MapMarker } from '$/components/Map';

interface Props {
    own?: boolean;
    latitude: number;
    longitude: number;
    onClick?: () => void;
    onClose?: () => void;
    isFromRentalDuck?: boolean;
    farm?: {
        title: string;
        address: string;
        imageUrl: string;
    };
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
const rentalEgg = '/static/img/hunt/egg/rental.png';
const farmEgg = '/static/img/hunt/egg/collective_farm.png';

const getIconUrl = ({ own, isFromRentalDuck, farm }) => {
    let iconUrl = goldenEgg;

    if (own && isFromRentalDuck) {
        iconUrl = rentalEgg;
    }

    if (!own) {
        iconUrl = otherEgg;
    }

    if (!own && farm) {
        iconUrl = farmEgg;
    }

    return iconUrl;
};

const Egg = ({ isFromRentalDuck, own, latitude, longitude, onClick, onClose, farm }: Props): JSX.Element => (
    <MapMarker
        latitude={latitude}
        longitude={longitude}
        iconUrl={getIconUrl({ isFromRentalDuck, own, farm })}
        shape={eggShape}
        anchor={anchor}
        onSelect={onClick}
        onDeselect={onClose}
        clickable
    />
);

export default Egg;
