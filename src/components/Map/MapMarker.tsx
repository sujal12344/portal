import { useEffect, useMemo, type ReactElement } from 'react';

import { renderToString } from 'react-dom/server';

import type { MapIcon, MapMarkerShape, MapSymbol } from '$/types/maps';
import { MarkerController } from '$/services/maps';
import { useMapContext } from '$/components/Map/MapProvider';

type SymbolProps = {
    iconPath?: string;
    fillColor?: string;
    strokeColor?: string;
    iconRotation?: number | null;
    iconScale?: number;
    anchor?: { x: number; y: number };
};

type IconProps = {
    iconUrl?: string;
    height?: number;
    width?: number;
    origin?: { x: number; y: number };
    anchor?: { x: number; y: number };
};

type Props = {
    latitude: number;
    longitude: number;
    shape?: MapMarkerShape;
    hidden?: boolean;
    clickable?: boolean;
    onSelect?: () => void;
    onDeselect?: () => void;
    children?: string | ReactElement;
} & (IconProps | SymbolProps);

const MapMarker = (props: Props): null => {
    const {
        longitude: lng,
        latitude: lat,
        children,
        shape,
        clickable = false,
        anchor,
        hidden,
        onSelect,
        onDeselect,
    } = props;
    const { height, width, iconUrl, origin } = 'iconUrl' in props ? props : ({} as IconProps);
    const { iconRotation, fillColor, iconScale, strokeColor, iconPath } =
        'iconPath' in props ? props : ({} as SymbolProps);
    const { mapController } = useMapContext();
    const markerController = useMemo(() => new MarkerController(), []);

    const icon = useMemo(
        (): MapIcon => ({
            url: iconUrl ?? '',
            size: height || width ? { height: height ?? 0, width: width ?? 0 } : undefined,
            origin,
            anchor,
        }),
        [iconUrl, height, width, origin, anchor],
    );
    const symbol = useMemo(
        (): MapSymbol => ({
            path: iconPath ?? '',
            fillColor,
            rotation: iconRotation,
            scale: iconScale,
            strokeColor,
            anchor,
        }),
        [anchor, fillColor, iconRotation, iconScale, iconPath, strokeColor],
    );

    useEffect(() => mapController?.addMarker(markerController), [mapController, markerController]);

    useEffect(() => {
        if (clickable != null) {
            markerController.mvc.setClickable(clickable);

            const unsubscribeClickListener = markerController.on('select', () => {
                onSelect?.();
            });

            const unsubscribeDeselectListener = markerController.on('deselect', () => {
                onDeselect?.();
            });

            return () => {
                unsubscribeClickListener();
                unsubscribeDeselectListener();
            };
        }
    }, [markerController, clickable, onSelect, onDeselect]);

    useEffect(() => {
        markerController.mvc.setPosition({ lng, lat });
    }, [markerController, lng, lat]);

    useEffect(() => {
        markerController.mvc.setVisible(!hidden);
    }, [markerController, hidden]);

    useEffect(() => {
        markerController.mvc.setShape(shape);
    }, [markerController, shape]);

    useEffect(() => {
        if (iconRotation != null) {
            markerController.changeRotation(iconRotation);
        }
    }, [markerController, iconRotation]);

    useEffect(() => {
        if (children) {
            markerController.changeTitle(typeof children === 'string' ? children : renderToString(children));
        }
    }, [markerController, children]);

    useEffect(() => {
        if (iconUrl) {
            markerController.setIcon(icon);
        }
    }, [markerController, iconUrl, icon]);

    useEffect(() => {
        if (iconPath) {
            markerController.setSymbol(symbol);
        }
    }, [markerController, iconPath, symbol]);

    return null;
};

export default MapMarker;
