import { useMemo } from 'react';
import { useRecoilValue } from 'recoil';

import { useQrHuntContext } from './QrHuntContext';
import isFinishedAtom from './state/isFinishedAtom';

// eslint-disable-next-line import/prefer-default-export
export const useIsFinished = (): boolean => {
    const isFinishedState = useRecoilValue(isFinishedAtom);
    const { end } = useQrHuntContext();
    const isFinished = useMemo(() => end.valueOf() <= new Date().valueOf(), [end]);

    return isFinished || isFinishedState;
};
