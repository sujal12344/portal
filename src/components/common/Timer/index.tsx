import { useRef, useState } from 'react';

import { useAnimationFrame } from '$/hooks/animation-frame';

import { TimeFormatsEnum } from './types';
import { getTime } from './utils';

const TIMEOUT = 1000;

interface Props {
    onFinished?: () => void;
    format: TimeFormatsEnum;
    finishText?: string;
    deadline: string | Date | undefined;
}

const Timer = ({ onFinished, format, finishText = '', deadline = '' }: Props): JSX.Element | null => {
    const [timer, setTimer] = useState(() => getTime({ format, finishText, deadline }));
    const spentTimeRef = useRef<number>(0);

    useAnimationFrame((time, cancel) => {
        if (timer === finishText) {
            cancel();
            onFinished?.();
            return;
        }

        spentTimeRef.current += time;

        if (spentTimeRef.current >= TIMEOUT) {
            spentTimeRef.current = 0;

            setTimer(getTime({ format, finishText, deadline }));
        }
    });

    if (!deadline) {
        return null;
    }

    return <>{timer}</>;
};

export { TimeFormatsEnum };
export default Timer;
