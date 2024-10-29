import { ONE_MINUTE } from '$shared/constants';
import { getAddress } from '$shared/domain/constants';
import type { Duckling } from '$shared/types';

import useDappStatic from '$/hooks/dapp/useDappStatic';
import useReactCountdown from '$/hooks/useReactCountdown';
import bredDucklingService from '$/services/api/bred-duckling';
import genesisDucklingService from '$/services/api/genesis-duckling';

import useBabyDuckDetails from './useBabyDuckDetails';

const BABY_DUCKS_DAPP_ADDRESS = getAddress('BABY_DUCKS_DAPP');

const getServiceByIssuer = (
    duckling: Duckling | undefined | null,
): { getStatic: (key: 'globalIssuedTimestamp') => Promise<integer> } | null => {
    if (!duckling) {
        return null;
    }

    return duckling.issuer === BABY_DUCKS_DAPP_ADDRESS ? genesisDucklingService : bredDucklingService;
};

const getCooldownByIssuer = (duckling: Duckling | undefined | null) => {
    if (!duckling) {
        return null;
    }

    return duckling.issuer === BABY_DUCKS_DAPP_ADDRESS ? ONE_MINUTE : 1.5 * ONE_MINUTE;
};

const useTurningIntoDuckTimer = (
    ducklingId: ducklingId,
): { timer: string; cooldownIsLoading: boolean; timerIsFinished: boolean } => {
    const { data: duckling } = useBabyDuckDetails(ducklingId);

    const serviceByIssuer = getServiceByIssuer(duckling);
    const cooldownByIssuer = getCooldownByIssuer(duckling);

    const {
        data: globalIssuedTimestamp,
        isLoading,
        isFetching,
    } = useDappStatic(serviceByIssuer, 'globalIssuedTimestamp');
    const { isFinished, minutes, seconds } = useReactCountdown(
        isLoading || isFetching ? null : (globalIssuedTimestamp ?? 0) + (cooldownByIssuer ?? 0),
    );

    return {
        cooldownIsLoading: isLoading || isFetching,
        timerIsFinished: isFinished,
        timer: `${minutes}:${seconds}`,
    };
};

export default useTurningIntoDuckTimer;
