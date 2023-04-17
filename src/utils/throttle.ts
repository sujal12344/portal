/**
 * @deprecated use the version from shared
 * @param callback
 * @param time
 */
const throttle = (callback: () => void, time: number): void => {
    let throttlePause;

    if (throttlePause) {
        return;
    }

    throttlePause = true;

    setTimeout(() => {
        callback();

        throttlePause = false;
    }, time);
};

export default throttle;
