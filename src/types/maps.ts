import { LongLat } from './geolocation';

export type MapMarkerShape =
    | {
          coords: [x: number, y: number, radius: number];
          type: 'circle';
      }
    | {
          coords: [x1: number, y1: number, x2: number, y2: number];
          type: 'rect';
      }
    | {
          coords: number[];
          type: 'poly';
      };

export type MapPoint = {
    x: number;
    y: number;
};

export type MapSize = {
    width: number;
    height: number;
};

export type MapIcon = {
    url: string;
    anchor?: MapPoint;
    origin?: MapPoint;
    size?: MapSize;
    scale?: number;
};

export type MapObjectStyle = {
    fillColor?: string;
    strokeColor?: string;
    strokeWeight?: number;
    fillOpacity?: number;
};

export type MapSymbol = MapObjectStyle & {
    path: string;
    rotation?: number | null;
    anchor?: MapPoint;
    scale?: number;
};

export type MapMarker = {
    position: LongLat;
    title?: string;
    shape?: MapMarkerShape;
    visible?: boolean;
    clickable?: boolean;
    image?: MapIcon | MapSymbol;
    halo?: MapObjectStyle & { radius: number };
};

export type MapCircle = {
    center: LongLat;
    radius: number;
    style: MapObjectStyle;
};
