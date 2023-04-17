// eslint-disable-next-line import/prefer-default-export
export const requestAnimationLoop = (
    cb: (deltaTime: number, cancel: () => void) => void,
    timeout = 0,
): (() => void) => {
    let id: number;
    let canceled = false;
    let previousTime;

    const cancel = () => {
        canceled = true;
        cancelAnimationFrame(id);
    };

    const loop = (time: number) => {
        if (canceled) {
            return;
        }
        if (previousTime !== undefined) {
            const deltaTime = time - previousTime;

            if (deltaTime >= timeout) {
                cb(deltaTime, cancel);
            }
        }

        previousTime = time;
        id = requestAnimationFrame(loop);
    };

    id = requestAnimationFrame(loop);

    return cancel;
};
