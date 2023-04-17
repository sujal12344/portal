import { useEffect, useRef, useState } from 'react';

const useTimer = (duration: number): number => {
    const [timer, setTimer] = useState(duration);
    const timerRef = useRef(timer);
    timerRef.current = timer;

    useEffect(() => {
        let t = timerRef.current;
        const intervalId = window.setInterval(() => {
            t = Math.max(t - 1, 0);
            setTimer(t);
        }, 1000);

        return () => {
            if (intervalId) window.clearInterval(intervalId);
        };
    }, []);

    return timer;
};

export default useTimer;
