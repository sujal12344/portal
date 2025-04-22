import dayjs from 'dayjs';
import { useEffect, useState } from 'react';

import { getAddress } from '$shared/domain/constants';

import { useInterval } from '$/hooks/timers';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';
import { useRecoilValue } from 'recoil';
import { duckPageRefetchAtom } from '$/pages/DuckPage/config';
import { useRouteParams } from '$/hooks/react-router';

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

interface UseUnlockDataParams {
    canBeUnstakenAt: number | null;
}

interface UseUnlockDataReturn {
    canBeUnstaked: boolean;
    unlockTimer: string;
    canBeRequestedForUnstake: boolean;
    showUnstakeButton: boolean;
    showRequestUnstakeButton: boolean;
    lockedTillDate: string;
}

const useUnlockData = ({ canBeUnstakenAt }: UseUnlockDataParams = { canBeUnstakenAt: null }): UseUnlockDataReturn => {
    const { nftId } = useRouteParams();
    const ts = useRecoilValue(duckPageRefetchAtom);
    const { data: duckDetails } = useDuckDetailsV2(nftId, ts);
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
