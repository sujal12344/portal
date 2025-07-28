import { useEffect } from 'react';

import type { AsyncState, HuntTheme } from '$/types';

import useFeatureFlag from '../features/useFeatureFlag';
import { useChangeHuntUserSetting, useHuntUserSettings } from '../hunt/hunt-user-settings';
import useEffectiveCallback from '../useEffectiveCallback';

const useHuntTheme = (): AsyncState<HuntTheme> => {
    const { isEnabled: isHalloweenEnabled, isLoading: isFeatureLoading } = useFeatureFlag('HALLOWEEN_ENABLED', {
        withLoading: true,
    });
    const {
        data: { theme = isHalloweenEnabled ? 'halloween' : 'default' } = {},
        isFetching,
        isLoading,
    } = useHuntUserSettings();
    const { mutateAsync: changeUserSetting, isLoading: isMutating } = useChangeHuntUserSetting();

    const setSetting = useEffectiveCallback(async (theme: HuntTheme) => {
        await changeUserSetting({ theme });
    });

    useEffect(() => {
        const body = document.getElementsByTagName('body')[0];
        const value = body?.style.getPropertyValue('--color-yellow');

        if (!body || value || isFeatureLoading || !isHalloweenEnabled || theme !== 'halloween') {
            return;
        }

        body.style.setProperty('--color-yellow', '#f9922f');

        return () => {
            body.style.removeProperty('--color-yellow');
        };
    }, [theme, isFeatureLoading, isHalloweenEnabled]);

    return {
        value: isHalloweenEnabled ? theme : 'default',
        set: setSetting,
        isLoading: isFetching || isMutating || isLoading || isFeatureLoading,
    };
};

export default useHuntTheme;
