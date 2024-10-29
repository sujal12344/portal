import EventEmitter from '$shared/structures/EventEmitter';
import type { HuntReward } from '$shared/types';

type AREvents = {
    EGG_CAPTURED_ANIMATION_START: never;
    EGG_CAPTURED_ANIMATION_END: HuntReward;
    GPS_UPDATED: GeolocationPosition;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    DEBUG: Record<string, any>;
};

class ARSceneEventBus extends EventEmitter<AREvents> {}

const arSceneEventBus = new ARSceneEventBus();

export default arSceneEventBus;
