import type { IEventEmitter } from '$shared/types';

import type { LongLat } from '$/types';

export interface IMapController {
    mvc: google.maps.Map | null;
    addMarker(markerController: IMarkerController): () => void;
    addObject(objectController: IObjectController): () => void;
    center(coordinates?: LongLat): LongLat;
    zoomIn(): void;
    zoomOut(): void;
}

export interface IMarkerController extends IEventEmitter<{ select: never; deselect: never }> {
    id: string;
    title: string;
    mvc: google.maps.Marker;
    onTitleChange(listener: (newTitle: string) => void): () => void;
    offTitleChange(): this;
}

export interface IBoundInfoWindowController {
    open(): void;
    close(): void;
}

export interface IInfoWindowController extends IEventEmitter<{ open: never; close: never }> {
    onOpen(listener: () => void): () => void;
    onClose(listener: () => void): () => void;
    bind(marker: IMarkerController): IBoundInfoWindowController;
}

export interface IBoundCircleController {
    render(): void;
}

export interface IObjectController {
    id: string;
    mvc: google.maps.Circle | google.maps.Polygon | google.maps.Polyline | google.maps.Rectangle;
}

export interface ICircleController extends IObjectController {
    mvc: google.maps.Circle;
    bind(map: IMapController): IBoundCircleController;
    remove(): ICircleController;
}
