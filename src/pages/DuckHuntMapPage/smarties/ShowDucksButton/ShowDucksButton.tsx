import React from 'react';
import { useTranslation } from 'react-i18next';

import { RoundButton } from '$/components/duck-hunt/controls';
import Icon from '$/components/common/Icon';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { useHuntUserSettings, useChangeHuntUserSetting } from '$/hooks/hunt/hunt-user-settings';
import useHuntTheme from '$/hooks/themes/useHuntTheme';
import { showSuccessMessage } from '$/services/utils';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';
import duckImg from '$/assets/sprite/duck.svg';
import duckCrosseOutImg from '$/assets/sprite/duck-crossed-out.svg';

const ShowDucksButton = (): JSX.Element => {
    const { t } = useTranslation();
    const { data: { showMyDucks } = {}, isFetching } = useHuntUserSettings();
    const { value: theme } = useHuntTheme();
    const { mutateAsync: changeUserSetting, isLoading: isMutating } = useChangeHuntUserSetting();
    const isFeatureEnabled = useFeatureFlag('HUNT_SHOW_DUCKS_ENABLED');

    const toggle = useEffectiveCallback(async () => {
        await changeUserSetting({ showMyDucks: !showMyDucks });
        if (!showMyDucks) {
            showSuccessMessage(t, 'duck_hunt.map.notifications.duck_shown');
        }
    });
    const vampire = showMyDucks ? '🧛' : '🧛🏻';

    return (
        <RoundButton
            title={showMyDucks ? 'Hide\u00A0ducks' : 'Show\u00A0ducks'}
            icon={theme === 'halloween' ? vampire : <Icon item={showMyDucks ? duckCrosseOutImg : duckImg} />}
            disabled={!isFeatureEnabled || isMutating || isFetching}
            onClick={toggle}
        />
    );
};

export default ShowDucksButton;
