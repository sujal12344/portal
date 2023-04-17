import { useSetRecoilState } from 'recoil';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';
import { canShowJuneFirstCharityModal } from '$/browser/localStorage';
import state from '$/state';

const useJuneFirstCharityModalOpener = (): (() => void) => {
    const setVisibility = useSetRecoilState(state.modals.childrenDayCharity.visibilityAtom);
    const isFeatureEnabled = useFeatureFlag('JUNE_FIRST_CHARITY_ENABLED');

    return useEffectiveCallback(() => {
        if (isFeatureEnabled && canShowJuneFirstCharityModal()) {
            setVisibility(true);
        }
    });
};

export default useJuneFirstCharityModalOpener;
