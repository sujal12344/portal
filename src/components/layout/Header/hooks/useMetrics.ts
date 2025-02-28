import { useEffect, useState } from 'react';

import { getEnv } from '$shared/utils';

import localStorage from '$/utils/localStorage';
import reachGoal from '$/utils/reachGoal';

const useMetrics = (): void => {
    const [ga, setGA] = useState(false);
    const [intercom, setIntercom] = useState(false);
    const [attemptsCount, setAttemptsCount] = useState(0);

    const localStorageData = localStorage.get('angle-store-key');

    useEffect(() => {
        if (!localStorageData || getEnv() === 'development') {
            return;
        }

        const {
            auth,
            auth: { address, type, eggsBalance, wavesBalance },
        } = localStorageData;

        if ((intercom && ga) || attemptsCount >= 20) {
            return;
        }

        const intervalId = setInterval(() => {
            setAttemptsCount(attemptsCount + 1);

            if (typeof globalThis.ga !== 'undefined' && !ga) {
                reachGoal('auth', { address }, type, address);
                setGA(true);
            }

            if (typeof globalThis.Intercom !== 'undefined' && !intercom) {
                // eslint-disable-next-line no-console
                console.log(`Sending data to intercom...`);
                globalThis.Intercom('update', {
                    ...auth,
                    eggsBalance: eggsBalance * 100,
                    wavesBalance: wavesBalance * 1e8,
                });

                setIntercom(true);
            }
        }, 3000);

        return () => clearInterval(intervalId);
    }, []); // eslint-disable-line
};

export default useMetrics;
