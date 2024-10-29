import { useTranslation } from 'react-i18next';

import { ROUTES } from '$/constants';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { useRouteParams } from '$/hooks/react-router';
import { useTurtleDetailsV2 } from '$/hooks/turtle';
import { turtleDetailsQueryKey } from '$/hooks/turtle/useTurtleDetailsV2';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import showError from '$/utils/showError';

import { useImageCacheReset } from '../../../hooks';

const useInvokeUnstake = (turtleId: turtleId) => {
    const { authType } = useAuth();
    const { data: turtle } = useTurtleDetailsV2(turtleId);
    const invalidateQueryCache = useInvalidateQueryCache(turtleDetailsQueryKey(turtleId));
    const { data: extraFee } = useOracleStaticValue('extraFee');

    return useEffectiveCallback(async () => {
        if (!turtle) {
            return;
        }

        const { waitForTransaction } = await transactionService.invokeAuthService(
            authService.unstakeTurtleNFT,
            authType,
            turtle.assetId,
            extraFee,
        );

        await waitForTransaction();
        return invalidateQueryCache();
    });
};

const useOnFarmingHandlers = (): (() => Promise<void>) => {
    const { nftId } = useRouteParams(ROUTES.TURTLE);
    const { t } = useTranslation();
    const invokeUnstake = useInvokeUnstake(nftId);
    const imageCacheReset = useImageCacheReset();

    return useEffectiveCallback(async () => {
        try {
            await invokeUnstake();
            imageCacheReset();

            showSuccessMessage(t, 'turtlepage.farming.removed_from_farming');
        } catch (err) {
            showError(err, t);
        }
    });
};

export default useOnFarmingHandlers;
