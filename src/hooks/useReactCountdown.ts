import { useMemo, useState } from 'react';

import { useInterval } from '$/hooks/timers';

type Divided = {
    isFinished: boolean;
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
};

const useReactCountdown = (until: number | string | Date | null): Divided => {
    const countdownDate = useMemo(() => (until == null ? null : new Date(until).getTime()), [until]);
    const [isFinished, setIsFinished] = useState(() =>
        countdownDate == null ? false : countdownDate - Date.now() <= 0,
    );
    const [timerDays, setTimerDays] = useState('00');
    const [timerHours, setTimerHours] = useState('00');
    const [timerMinutes, setTimerMinutes] = useState('00');
    const [timerSeconds, setTimerSeconds] = useState('00');

    useInterval(
        () => {
            if (countdownDate == null) {
                setTimerDays('--');
                setTimerHours('--');
                setTimerMinutes('--');
                setTimerSeconds('--');
                return;
            }
            const distance = countdownDate - Date.now();
            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);
            if (distance < 0) {
                setIsFinished(true);
            }
            setTimerDays(days < 0 ? '00' : days.toString());
            setTimerHours(hours < 0 ? '00' : hours.toString());
            setTimerMinutes(minutes < 0 ? '00' : minutes.toString().padStart(2, '0'));
            setTimerSeconds(seconds < 0 ? '00' : seconds.toString().padStart(2, '0'));
        },
        isFinished ? null : 1000,
    );

    return {
        isFinished,
        days: timerDays,
        hours: timerHours,
        minutes: timerMinutes,
        seconds: timerSeconds,
    };
};

export default useReactCountdown;
