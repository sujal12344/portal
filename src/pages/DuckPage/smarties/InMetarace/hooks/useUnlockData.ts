import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import dayjs from 'dayjs';

import { useDuckDetails } from '$/hooks/duck';

const HOUR = 3600000;

const getUnlockTimerText = (timeLeft: number): string => {
    const hours = dayjs
        .duration(timeLeft - HOUR)
        .asHours()
        .toFixed(0);

    if (timeLeft < 0) {
        return '00:00';
    }

    const rest = dayjs.duration(timeLeft).format('mm:ss');

    if (Number(hours) > 0) {
        return `${hours}:${rest}`;
    }

    return rest;
};

const useUnlockData = (): { canBeUnstaked: boolean; unlockTimer: string } => {
    const { nftId } = useParams<{ nftId: string }>();

    const [timeLeft, setTimeLeft] = useState<number>(0);

    const { data: { gameUnlockTime = 0 } = {} } = useDuckDetails(nftId);

    useEffect(() => {
        if (timeLeft < 0) {
            return;
        }

        const intervalId = setInterval(() => {
            setTimeLeft(gameUnlockTime - Date.now());
        }, 1000);

        return () => clearInterval(intervalId);
    }, [gameUnlockTime, timeLeft]);

    return {
        canBeUnstaked: Date.now() > gameUnlockTime,
        unlockTimer: getUnlockTimerText(timeLeft),
    };
};

export default useUnlockData;
