import { useEffect } from 'react';

import useEffectiveCallback from './useEffectiveCallback';

// eslint-disable-next-line import/prefer-default-export
export const useInterval = (callback: () => void, delay: number | null): void => {
    const savedCallback = useEffectiveCallback(() => callback());

    useEffect(() => {
        if (delay == null) {
            return;
        }

        const id = setInterval(() => savedCallback(), delay);

        return () => clearInterval(id);
    }, [delay, savedCallback]);
};
