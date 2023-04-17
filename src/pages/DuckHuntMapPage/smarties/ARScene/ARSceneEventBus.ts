import type { HuntReward } from '$shared/types';
import EventEmitter from '$shared/structures/EventEmitter';

type AREvents = {
    EGG_CAPTURED_ANIMATION_START: never;
    EGG_CAPTURED_ANIMATION_END: HuntReward;
    GPS_UPDATED: GeolocationPosition;
    DEBUG: Record<string, any>;
};

class ARSceneEventBus extends EventEmitter<AREvents> {}

const arSceneEventBus = new ARSceneEventBus();

export default arSceneEventBus;
