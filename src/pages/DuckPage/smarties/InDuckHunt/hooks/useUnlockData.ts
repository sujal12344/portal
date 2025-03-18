import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

import { getAddress } from '$shared/domain/constants';

import { useInterval } from '$/hooks/timers';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';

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
    {
        canBeUnstakenAt,
    }: {
        canBeUnstakenAt: integer | null;
    } = { canBeUnstakenAt: null },
): {
    canBeUnstaked: boolean;
    unlockTimer: string;
    canBeRequestedForUnstake: boolean;
    showUnstakeButton: boolean;
    showRequestUnstakeButton: boolean;
    lockedTillDate: string;
} => {
    const { nftId } = useParams<{ nftId: string }>();
    const { data: duckDetails } = useDuckDetailsV2(nftId || '');
    const lockedTillDateTimestamp = duckDetails?.locks.find((lock) => lock.dApp === getAddress('HUNT_DAPP'))
        ?.lockedTill as number;
    const lockedTillDate = getUnlockTimerText(lockedTillDateTimestamp - Date.now());
    const endTime = canBeUnstakenAt || lockedTillDateTimestamp || 0;
    const [timeLeft, setTimeLeft] = useState<number>(() => endTime - Date.now());
    const isFinished = timeLeft <= 1000;
    const canBeRequestedForUnstake = new Date() >= new Date(lockedTillDateTimestamp);

    useInterval(() => setTimeLeft(endTime - Date.now()), isFinished ? null : 1000);

    useEffect(() => {
        if (canBeUnstakenAt) {
            setTimeLeft(canBeUnstakenAt - Date.now());
        }
    }, [canBeUnstakenAt]);

    return {
        canBeUnstaked: !!canBeUnstakenAt && isFinished,
        unlockTimer: getUnlockTimerText(timeLeft),
        canBeRequestedForUnstake,
        showUnstakeButton: !!canBeUnstakenAt,
        showRequestUnstakeButton: !!lockedTillDateTimestamp && isFinished,
        lockedTillDate,
    };
};

export default useUnlockData;
