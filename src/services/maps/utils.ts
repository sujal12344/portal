import type { MapIcon, MapPoint, MapSize, MapSymbol } from '$/types';

export const getPoint = ({ x, y }: MapPoint): google.maps.Point => new google.maps.Point(x, y);

export const getSize = ({ width, height }: MapSize): google.maps.Size => new google.maps.Size(width, height);

export const getIcon = ({ url, size, anchor, origin }: MapIcon): google.maps.Icon => ({
    scaledSize: size ? getSize(size) : null,
    anchor: anchor ? getPoint(anchor) : null,
    origin: origin ? getPoint(origin) : null,
    url,
});

export const getSymbol = (symbol: MapSymbol): google.maps.Symbol => ({
    ...symbol,
    fillOpacity: symbol.fillColor ? symbol.fillOpacity ?? 1 : 0,
    strokeWeight: symbol.strokeColor ? symbol.strokeWeight ?? 1 : 0,
    anchor: symbol.anchor ? getPoint(symbol.anchor) : null,
});
