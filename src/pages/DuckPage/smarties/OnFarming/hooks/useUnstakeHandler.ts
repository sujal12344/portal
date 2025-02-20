import { useTranslation } from 'react-i18next';

import { IDuckDetailsLocked } from '$shared/types/ducks';

import { ROUTES } from '$/constants';
import { duckDetailsQueryKey } from '$/hooks/duck';
import { ducksForDuckhouseQueryKey } from '$/hooks/duck/useDucksForDuckhouse';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { useRouteParams } from '$/hooks/react-router';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import showError from '$/utils/showError';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';
import ducksService from '$/services/api/ducks';
import { duckPageRefetchAtom } from '$/pages/DuckPage/config';
import { useSetRecoilState } from 'recoil';

const useInvokeUnstake = (duckId: duckId) => {
    const { authType, userAddress } = useAuth();
    const { data: duck } = useDuckDetailsV2(duckId);
    const invalidateQueryCache = useInvalidateQueryCache(duckDetailsQueryKey(duckId));
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { locks = [] } = duck as IDuckDetailsLocked;
    const house = ducksService.getDuckHouseByLock(locks);
    return useEffectiveCallback(async () => {
        if (!duck) {
            return;
        }
        if (house?.title) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.unstakeDuckFromHouse,
                authType,
                house.type,
                duck.assetId,
                extraFee,
            );
            await waitForTransaction();
            return invalidateQueryCache(ducksForDuckhouseQueryKey(userAddress));
        }

        const { waitForTransaction } = await transactionService.invokeAuthService(
            authService.unstakeNFT,
            authType,
            duck.assetId,
            extraFee,
        );

        await waitForTransaction();
        return invalidateQueryCache();
    });
};

const useOnFarmingHandlers = (): (() => Promise<void>) => {
    const { nftId } = useRouteParams(ROUTES.DUCK);
    const { t } = useTranslation();
    const invokeUnstake = useInvokeUnstake(nftId);
    const setTs = useSetRecoilState(duckPageRefetchAtom);

    return useEffectiveCallback(async () => {
        try {
            await invokeUnstake();
            setTs(Date.now());
            showSuccessMessage(t, 'duckpage.farming.removed_from_farming');
        } catch (err) {
            showError(err, t);
        }
    });
};

export default useOnFarmingHandlers;
