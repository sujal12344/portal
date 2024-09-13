import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import dayjs from 'dayjs';

import { useInterval } from '$/hooks/timers';
import useDuckHuntDetails from '$/hooks/duck/useHuntDetails';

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

const useUnlockData = (
    { canBeUnstakenAt }: { canBeUnstakenAt: integer | null } = { canBeUnstakenAt: null },
): {
    canBeUnstaked: boolean;
    unlockTimer: string;
    canBeRequestedForUnstake: boolean;
    showUnstakeButton: boolean;
    showRequestUnstakeButton: boolean;
} => {
    const { nftId } = useParams<{ nftId: string }>();
    const { data } = useDuckHuntDetails(nftId);

    const endTime = canBeUnstakenAt || data?.hunt.canBeUnstakenAt || 0;
    const [timeLeft, setTimeLeft] = useState<number>(() => endTime - Date.now());
    const isFinished = timeLeft <= 1000;

    useInterval(() => setTimeLeft(endTime - Date.now()), isFinished ? null : 1000);

    useEffect(() => {
        if (canBeUnstakenAt) {
            setTimeLeft(canBeUnstakenAt - Date.now());
        }
    }, [canBeUnstakenAt]);

    return {
        canBeUnstaked: !!canBeUnstakenAt && isFinished,
        unlockTimer: getUnlockTimerText(timeLeft),
        canBeRequestedForUnstake: !canBeUnstakenAt && isFinished,
        showUnstakeButton: !!canBeUnstakenAt,
        showRequestUnstakeButton: !canBeUnstakenAt,
    };
};

export default useUnlockData;
