import { useEffect, useRef } from 'react';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';

export const useAnimationFrame = (callback: (time: number, cancel: () => void) => void): void => {
    const requestRef = useRef<number>();
    const previousTimeRef = useRef<number>();

    const cancel = () => cancelAnimationFrame(requestRef.current ?? 0);
    const wrappedCallback = useEffectiveCallback((deltaTime, cancel) => callback(deltaTime, cancel));

    useEffect(() => {
        const animate = (time: number) => {
            if (previousTimeRef.current !== undefined) {
                const deltaTime = time - previousTimeRef.current;
                wrappedCallback(deltaTime, cancel);
            }
            previousTimeRef.current = time;
            requestRef.current = requestAnimationFrame(animate);
        };

        requestRef.current = requestAnimationFrame(animate);
        return cancel;
    }, [wrappedCallback]);
};

export const useAnimationFrameInterval = (callback: () => void, interval: number): void => {
    const spent = useRef(0);

    useAnimationFrame((diff) => {
        if (spent.current >= interval) {
            spent.current = 0;
            callback();
        } else {
            spent.current += diff;
        }
    });
};
