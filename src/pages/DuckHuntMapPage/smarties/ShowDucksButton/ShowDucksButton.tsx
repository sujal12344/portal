import { useTranslation } from 'react-i18next';

import { RoundButton } from '$/components/duck-hunt/controls';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';
import { useChangeHuntUserSetting, useHuntUserSettings } from '$/hooks/hunt/hunt-user-settings';
import useHuntTheme from '$/hooks/themes/useHuntTheme';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { showSuccessMessage } from '$/services/utils';

const duckCrosseOutImg = '/svg/duck-crossed-out.svg';
const duckImg = '/svg/duck.svg';

const ShowDucksButton = (): JSX.Element => {
    const { t } = useTranslation('DuckHunt');
    const { data: { showMyDucks } = {}, isFetching } = useHuntUserSettings();
    const { value: theme } = useHuntTheme();
    const { mutateAsync: changeUserSetting, isPending: isMutating } = useChangeHuntUserSetting();
    const isFeatureEnabled = useFeatureFlag('HUNT_SHOW_DUCKS_ENABLED');

    const toggle = useEffectiveCallback(async () => {
        await changeUserSetting({ showMyDucks: !showMyDucks });
        if (!showMyDucks) {
            showSuccessMessage(t, 'map.notifications.duck_shown');
        }
    });
    const vampire = showMyDucks ? '🧛' : '🧛🏻';

    return (
        <RoundButton
            title={showMyDucks ? 'Hide\u00A0ducks' : 'Show\u00A0ducks'}
            icon={theme === 'halloween' ? vampire : <img src={showMyDucks ? duckCrosseOutImg : duckImg} alt="Duck" />}
            disabled={!isFeatureEnabled || isMutating || isFetching}
            onClick={toggle}
        />
    );
};

export default ShowDucksButton;
