// eslint-disable-next-line import/prefer-default-export

import { GEOLOCATION_ERROR } from '$shared/enums/geolocation';
import { isDevEnv } from '$shared/utils';

import type { ApproximateDistance, LongLat } from '$/types';

export const getLocation = (): Promise<GeolocationPosition> =>
    new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            return reject(new Error('getLocation: Geolocation is not supported'));
        }

        navigator.geolocation.getCurrentPosition(
            resolve,
            (reason) => {
                if (reason.code === reason.TIMEOUT) {
                    return navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: false });
                }
                reject(reason);
            },
            { enableHighAccuracy: true, timeout: 5000 },
        );
    });

/**
 * @param {LongLat} coords1
 * @param {LongLat} coords2
 * @return {number} distance in meters
 */
export const calculateDistance = ({ lat: lat1, lng: lon1 }: LongLat, { lat: lat2, lng: lon2 }: LongLat): number => {
    if (lat1 === lat2 && lon1 === lon2) {
        return 0;
    }

    const radlat1 = (Math.PI * lat1) / 180;
    const radlat2 = (Math.PI * lat2) / 180;
    const theta = lon1 - lon2;
    const radtheta = (Math.PI * theta) / 180;
    let dist = Math.sin(radlat1) * Math.sin(radlat2) + Math.cos(radlat1) * Math.cos(radlat2) * Math.cos(radtheta);
    if (dist > 1) {
        dist = 1;
    }
    dist = Math.acos(dist);
    dist = (dist * 180) / Math.PI;
    dist = dist * 60 * 1.1515;
    return dist * 1609.344;
};

/**
 * @param {LongLat} coords
 * @return {number} distance in meters
 */
export const getOffsetToNorth = ({ lat, lng }: LongLat, offset: number): LongLat => {
    const earth = 6378.137; // radius of the earth in kilometer
    const pi = Math.PI;
    const m = 1 / (((2 * pi) / 360) * earth) / 1000; // 1 meter in degree

    const newLat = lat + offset * m;
    const newLng = lng + (offset * m) / Math.cos(lat * (pi / 180));
    return { lat: newLat, lng: newLng };
};

/**
 * @param {GeolocationPosition} currentPosition
 * @param {LongLat} toPoint
 */
export const calculateDistanceFromCurrentLocation = (
    currentPosition: { coords: GeolocationCoordinates },
    toPoint: LongLat,
): ApproximateDistance => {
    const { lng, lat } = toPoint;
    const {
        coords: { latitude, longitude, accuracy },
    } = currentPosition;
    const distance = calculateDistance({ lat, lng }, { lat: latitude, lng: longitude });

    return {
        distance,
        accuracy,
        spread: { from: Math.max(distance - accuracy, 0), to: distance + accuracy },
    };
};

export const subscribeToGeolocation = (
    onSuccess: (currentPosition: GeolocationPosition) => void,
    onError?: (code: GEOLOCATION_ERROR, message: string) => void,
): (() => void) => {
    if (!navigator.geolocation) {
        onError?.(GEOLOCATION_ERROR.GEOLOCATION_NOT_AVAILABLE, 'Geolocation is not supported');
        if (isDevEnv()) {
            console.error('subscribeToGeolocation: Geolocation is not supported');
        }

        return () => void 0;
    }
    const watch = { id: 0 };

    const errorHandler = ({ code, message, PERMISSION_DENIED, POSITION_UNAVAILABLE }: GeolocationPositionError) => {
        if (code === PERMISSION_DENIED) {
            onError?.(GEOLOCATION_ERROR.PERMISSION_DENIED, message);
        }
        if (code === POSITION_UNAVAILABLE) {
            onError?.(GEOLOCATION_ERROR.POSITION_UNAVAILABLE, message);
        }
        if (isDevEnv()) {
            console.error(`[ERROR][GEOLOCATION] (${code}): ${message}`);
        }
    };

    watch.id = navigator.geolocation.watchPosition(
        onSuccess,
        (error) => {
            if (error.code === error.TIMEOUT) {
                watch.id = navigator.geolocation.watchPosition(onSuccess, errorHandler, { enableHighAccuracy: false });
            } else {
                errorHandler(error);
            }
        },
        { enableHighAccuracy: true, timeout: 5000 },
    );

    return () => {
        navigator.geolocation.clearWatch(watch.id);
    };
};

export const getNearestLocation = (currentLocation: LongLat, locations: LongLat[]): [long: number, lat: number] => {
    const { coordinates } = locations.reduce<{ nearestDistance: number; coordinates: [long: number, lat: number] }>(
        (res, { lat, lng }) => {
            const distance = calculateDistance({ lat, lng }, currentLocation);

            if (distance < res.nearestDistance) {
                return {
                    nearestDistance: distance,
                    coordinates: [lng, lat],
                };
            }

            return res;
        },
        { nearestDistance: Infinity, coordinates: [0, 0] },
    );

    return coordinates;
};
