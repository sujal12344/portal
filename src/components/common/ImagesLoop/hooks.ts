import { useRef, useState } from 'react';

import { useAnimationFrame } from '$/hooks/animation-frame';

interface UseImagesLoop {
    (args: { timeout: number; generateQueue: () => string[] }): {
        queue: string[];
        visibleIndex: number;
    };
}

const nextInCycle = (i: number, cycleSize: number): number => (i + 1) % cycleSize;

const useImagesLoop: UseImagesLoop = ({ timeout, generateQueue }) => {
    const [queue, setQueue] = useState(generateQueue);
    const [index, setIndex] = useState(0);
    const spentTimeRef = useRef<number>(0);

    useAnimationFrame((time: number) => {
        spentTimeRef.current += time;

        if (spentTimeRef.current >= timeout) {
            spentTimeRef.current = 0;

            if (index >= queue.length - 1) {
                setQueue(generateQueue());
            }

            setIndex((i) => nextInCycle(i, queue.length));
        }
    });

    return { queue, visibleIndex: index };
};

export default useImagesLoop;
