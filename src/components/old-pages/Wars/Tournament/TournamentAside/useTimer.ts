import { useEffect, useState } from 'react';

const formatTimerString = (to: number) => {
    const t = (to - Date.now()) / 1000;

    if (t <= 0) {
        return '00:00';
    }

    let str = '';
    const hrs = Math.floor(t / 60 / 60);
    const mnts = Math.floor((t - hrs * 60 * 60) / 60);

    if (hrs <= 0) {
        str += '00:';
    } else {
        str += `${hrs < 10 ? `0${hrs}` : hrs}:`;
    }
    str += mnts < 10 ? `0${mnts}` : mnts;

    return str;
};

const useTimer = (to: number): string => {
    const [timer, setTimer] = useState('');

    useEffect(() => {
        const intervalId = setInterval(() => {
            setTimer(formatTimerString(to));
        }, 1000);
        setTimer(formatTimerString(to));

        return () => clearInterval(intervalId);
    }, [to]);

    return timer;
};

export default useTimer;
