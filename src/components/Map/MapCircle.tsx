import React, { ReactNode, useEffect, useMemo } from 'react';

import { useMapContext } from '$/components/Map/MapProvider';
import { CircleController } from '$/services/maps';

interface Props {
    latitude: number;
    longitude: number;
    radius: number;
    fillColor?: string;
    strokeColor?: string;
    strokeWeight?: number;
    fillOpacity?: number;
    children?: ReactNode | ReactNode[];
}

const MapCircle = (props: Props): JSX.Element => {
    const { longitude, latitude, radius, fillColor, strokeColor, strokeWeight, fillOpacity, children } = props;
    const { mapController } = useMapContext();
    const circleController = useMemo(() => new CircleController(), []);

    useEffect(() => mapController?.addObject(circleController), [mapController, circleController]);

    useEffect(() => {
        circleController.mvc.setCenter({ lat: latitude, lng: longitude });
    }, [circleController, longitude, latitude]);

    useEffect(() => {
        circleController.mvc.setRadius(radius);
    }, [circleController, radius]);

    useEffect(() => {
        circleController.mvc.setOptions({
            fillColor,
            strokeColor,
            strokeWeight,
            fillOpacity,
        });
    }, [circleController, fillColor, strokeColor, strokeWeight, fillOpacity]);

    return <>{React.Children.toArray(children)}</>;
};

export default MapCircle;
