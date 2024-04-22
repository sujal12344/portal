import { v4 as uuid } from 'uuid';

import type { IBoundCircleController, ICircleController, IMapController } from './types';

class CircleController implements ICircleController {
    id: string;

    mvc: google.maps.Circle;

    constructor() {
        this.id = uuid();
        this.mvc = new google.maps.Circle({
            clickable: false,
        });
    }

    bind(mapService: IMapController): IBoundCircleController {
        return {
            render: () => {
                this.mvc.setMap(mapService.mvc);
            },
        };
    }

    remove(): this {
        this.mvc.setMap(null);

        return this;
    }
}

export default CircleController;
