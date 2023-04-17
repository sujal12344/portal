import type { IEventEmitter } from '$shared/types';

import type { IMapController, IMarkerController, IObjectController } from '$/services/maps/types';
import { getLocation } from '$/browser/geolocation';
import { LongLat } from '$/types';

interface MapOptions {
    enableUI?: boolean;
    theme?: keyof typeof MAP_STYLE;
    mapType?: 'hybrid' | 'roadmap' | 'satellite' | 'terrain';
    zoom?: number;
    enableZoomControl?: boolean;
}

const MAP_STYLE = {
    HUNT_DARK: 'cb6e2c59b58146a9',
    HUNT_DARK_HALLOWEEN: 'c1836ecbe5bcf66f',
};

class MapController implements IMapController {
    private static getCurrentLocation = async () => {
        const { coords } = await getLocation();

        return { lat: coords.latitude, lng: coords.longitude };
    };

    mvc: google.maps.Map | null = null;

    private readonly options: google.maps.MapOptions;

    private readonly root: HTMLElement;

    private markers = new Map<string, IMarkerController>();

    private objects = new Map<string, IObjectController>();

    private selected: IEventEmitter<{ deselect: never; select: never }> | null = null;

    constructor(el: HTMLElement, options?: MapOptions) {
        const {
            enableUI = false,
            theme = 'HUNT_DARK',
            mapType = 'roadmap',
            zoom = 18,
            enableZoomControl = false,
        } = options ?? {};

        this.root = el;
        this.options = {
            mapId: MAP_STYLE[theme],
            disableDefaultUI: !enableUI,
            zoomControl: enableZoomControl,
            mapTypeId: mapType,
            zoom,
        };
    }

    private getMapOptions = async () => {
        const center = this.options.center ?? (await MapController.getCurrentLocation());

        return {
            ...this.options,
            center,
        };
    };

    private getZoom(): number {
        return this.mvc?.getZoom() ?? 0;
    }

    render = async (): Promise<void> => {
        if (this.mvc) {
            return;
        }

        this.mvc = new google.maps.Map(this.root, await this.getMapOptions());
    };

    addMarker(controller: IMarkerController): () => void {
        controller.mvc.setMap(this.mvc);

        controller.on('select', () => {
            this.selected?.emit('deselect');
            this.selected = controller;
        });
        this.markers.set(controller.id, controller);

        return () => {
            controller.mvc.setMap(null);
            this.markers.delete(controller.id);
        };
    }

    removeMarker(id: string): void {
        const marker = this.markers.get(id);
        if (!marker) {
            return;
        }
        marker.offTitleChange();
        marker.mvc.setMap(null);
        this.markers.delete(id);
    }

    removeAllMarkers(): void {
        this.markers.forEach((marker) => {
            google.maps.event.clearInstanceListeners(marker);
            marker.mvc.setMap(null);
        });
        this.markers.clear();
    }

    addObject(controller: IObjectController): () => void {
        controller.mvc.setMap(this.mvc);
        this.objects.set(controller.id, controller);

        return () => {
            controller.mvc.setMap(null);
            this.objects.delete(controller.id);
        };
    }

    zoomIn(): void {
        this.mvc?.setZoom(Math.min(19, this.getZoom() + 1));
    }

    zoomOut(): void {
        this.mvc?.setZoom(Math.max(0, this.getZoom() - 1));
    }

    center(coordinates?: LongLat): LongLat {
        if (coordinates) {
            this.mvc?.setCenter(coordinates);
        }

        return this.mvc?.getCenter()?.toJSON() ?? { lat: 0, lng: 0 };
    }
}

export default MapController;
