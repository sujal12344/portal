import * as geolib from 'geolib';
import type { TUserLocation } from '../config/types';

export const MAX_LONGITUDE = 180;
export const MAX_LATITUDE = 90;

export const getMaxRadius = (huntPower: number, duckName: string) => {
    const genesSet = new Set();
    duckName
        .split('-')[1]
        .split('')
        .map((gene) => {
            genesSet.add(gene);
        });
    return ((15.733 - Math.sqrt(huntPower)) / (genesSet.size + 1)) * 1000;
};

export const move = (
    [lng, lat]: readonly [lng: number, lat: number],
    distance: number,
    bearing: number,
): readonly [lng: number, lat: number] => {
    const { longitude, latitude } = geolib.computeDestinationPoint(
        { latitude: lat, longitude: lng },
        distance,
        bearing,
    );

    return [longitude, latitude];
};

export const getBearing = (
    [originLng, originLat]: readonly [lng: number, lat: number],
    [destLng, destLat]: readonly [lng: number, lat: number],
): number => {
    return geolib.getRhumbLineBearing(
        { latitude: originLat, longitude: originLng },
        { latitude: destLat, longitude: destLng },
    );
};

export const getPreciseDistance = (startPoint: TUserLocation, endPoint: TUserLocation): number => {
    return geolib.getPreciseDistance(
        { latitude: startPoint.location.coordinates[1], longitude: startPoint.location.coordinates[0] },
        { latitude: endPoint.location.coordinates[1], longitude: endPoint.location.coordinates[0] },
    );
};
