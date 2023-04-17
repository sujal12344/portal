import { v4 as uuid } from 'uuid';

import EventEmitter from '$shared/structures/EventEmitter';

import type { LongLat, MapIcon, MapSymbol } from '$/types';

import type { IMarkerController } from './types';
import { getIcon, getSymbol } from './utils';

class MarkerController extends EventEmitter<{ select: never; deselect: never }> implements IMarkerController {
    id: string;

    mvc: google.maps.Marker;

    constructor() {
        super();
        this.id = uuid();
        this.mvc = new google.maps.Marker();

        this.mvc.addListener('click', () => {
            this.emit('select');
        });
    }

    get title(): string {
        return this.mvc.getTitle() ?? '';
    }

    get position(): LongLat {
        return this.mvc.getPosition()?.toJSON() ?? { lng: 0, lat: 0 };
    }

    set position(location: LongLat) {
        this.mvc.setPosition(location);
    }

    onTitleChange(listener: (newTitle: string) => void): () => void {
        const unsubscribe = this.mvc.addListener('title_changed', () => {
            listener(this.title);
        });

        return () => {
            google.maps.event.removeListener(unsubscribe);
        };
    }

    offTitleChange(): this {
        google.maps.event.clearListeners(this.mvc, 'title_changed');

        return this;
    }

    changeTitle(newTitle: string): void {
        this.mvc?.setTitle(newTitle);
    }

    changeRotation(rotation: number): void {
        const icon = this.mvc?.getIcon();

        if (icon && typeof icon === 'object') {
            this.mvc?.setIcon({
                ...icon,
                rotation,
            });
        }
    }

    setIcon(icon: MapIcon): void {
        this.mvc.setIcon(getIcon(icon));
    }

    setSymbol(symbol: MapSymbol): void {
        this.mvc.setIcon(getSymbol(symbol));
    }
}

export default MarkerController;
