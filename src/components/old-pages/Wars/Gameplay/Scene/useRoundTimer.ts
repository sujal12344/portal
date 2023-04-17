import { useEffect, useState } from 'react';

import lightFormat from 'date-fns/lightFormat';

import type { GameplayRound } from '$shared/types';

const useRoundTimer = (round: GameplayRound | null): string => {
    const [timer, setTimer] = useState<string>('0:00');

    useEffect(() => {
        if (!round) return;
        const intervalId = window.setInterval(() => {
            const duration: number = round.finishIn - Date.now();
            setTimer(duration >= 0 ? lightFormat(duration, 'mm:ss') : '0:00');
        }, 1000);

        return () => clearInterval(intervalId);
    }, [round]);

    return timer;
};

export default useRoundTimer;
