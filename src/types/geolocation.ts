export type UserGeolocation = {
    coords: GeolocationCoordinates;
    status: 'inactive' | 'active' | 'disabled';
};

export type LongLat = {
    lat: number;
    lng: number;
};

export type ApproximateDistance = {
    distance: number;
    accuracy: number;
    spread: { from: number; to: number };
};
