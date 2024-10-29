import { useTranslation } from 'react-i18next';

import { ROUTES } from '$/constants';
import { duckDetailsQueryKey, useDuckDetails } from '$/hooks/duck';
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

import { useImageCacheReset } from '../../../hooks';

const useInvokeUnstake = (duckId: duckId) => {
    const { authType, userAddress } = useAuth();
    const { data: duck } = useDuckDetails(duckId);
    const invalidateQueryCache = useInvalidateQueryCache(duckDetailsQueryKey(duckId));
    const { data: extraFee } = useOracleStaticValue('extraFee');

    return useEffectiveCallback(async () => {
        if (!duck) {
            return;
        }
        if (duck.duckHouseType) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.unstakeDuckFromHouse,
                authType,
                duck.duckHouseType,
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
    const imageCacheReset = useImageCacheReset();

    return useEffectiveCallback(async () => {
        try {
            await invokeUnstake();
            imageCacheReset();

            showSuccessMessage(t, 'duckpage.farming.removed_from_farming');
        } catch (err) {
            showError(err, t);
        }
    });
};

export default useOnFarmingHandlers;
