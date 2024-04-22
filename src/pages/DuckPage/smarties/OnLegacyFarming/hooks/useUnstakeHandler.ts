import { useTranslation } from 'react-i18next';

import { isJackpot } from '$shared/domain/ducks';

import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';
import { useRouteParams } from '$/hooks/react-router';
import { duckDetailsQueryKey, useDuckDetails } from '$/hooks/duck';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import useJuneFirstCharityModalOpener from '$/hooks/useJuneFirstCharityModalOpener';
import { ducksForDuckhouseQueryKey } from '$/hooks/duck/useDucksForDuckhouse';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import { showSuccessMessage } from '$/services/utils';
import showError from '$/utils/showError';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';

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
                authService.unstakeLegacyDuckFromHouse,
                authType,
                duck.duckHouseType,
                duck.assetId,
                extraFee,
            );
            await waitForTransaction();
            return invalidateQueryCache(ducksForDuckhouseQueryKey(userAddress));
        }

        const { waitForTransaction } = await transactionService.invokeAuthService(
            authService.unstakeLegacyNFT,
            authType,
            duck.assetId,
            isJackpot(duck),
            extraFee,
        );

        await waitForTransaction();
        return invalidateQueryCache();
    });
};

const useOnFarmingHandlers = (): (() => Promise<void>) => {
    const { nftId } = useRouteParams(ROUTES.DUCK);
    const { t } = useTranslation();
    const openCharityModal = useJuneFirstCharityModalOpener();
    const invokeUnstake = useInvokeUnstake(nftId);
    const imageCacheReset = useImageCacheReset();

    return useEffectiveCallback(async () => {
        try {
            await invokeUnstake();
            imageCacheReset();

            showSuccessMessage(t, 'duckpage.farming.removed_from_farming');
            openCharityModal();
        } catch (err) {
            showError(err, t);
        }
    });
};

export default useOnFarmingHandlers;
