import { useTranslation } from 'react-i18next';

import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';
import { useRouteParams } from '$/hooks/react-router';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import useJuneFirstCharityModalOpener from '$/hooks/useJuneFirstCharityModalOpener';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import { showSuccessMessage } from '$/services/utils';
import showError from '$/utils/showError';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useMutantDetails, { mutantDetailsQueryKey } from '$/hooks/mutant/useMutantDetails';

import { useImageCacheReset } from '../../../hooks';

const useInvokeUnstake = (mutantId: string) => {
    const { authType } = useAuth();
    const { data: mutant } = useMutantDetails(mutantId);
    const invalidateQueryCache = useInvalidateQueryCache(mutantDetailsQueryKey(mutantId));
    const { data: extraFee } = useOracleStaticValue('extraFee');

    return useEffectiveCallback(async () => {
        if (!mutantId) {
            return;
        }

        const { waitForTransaction } = await transactionService.invokeAuthService(
            authService.unstakeMutantNFT,
            authType,
            mutant?.assetDetails?.assetId,
            extraFee,
        );

        await waitForTransaction();
        return invalidateQueryCache();
    });
};

const useOnFarmingHandlers = (): (() => Promise<void>) => {
    const { nftId } = useRouteParams(ROUTES.MUTANT);
    const { t } = useTranslation();
    const openCharityModal = useJuneFirstCharityModalOpener();
    const invokeUnstake = useInvokeUnstake(nftId);
    const imageCacheReset = useImageCacheReset();

    return useEffectiveCallback(async () => {
        try {
            await invokeUnstake();
            imageCacheReset();

            showSuccessMessage(t, 'turtlepage.farming.removed_from_farming');
            openCharityModal();
        } catch (err) {
            showError(err, t);
        }
    });
};

export default useOnFarmingHandlers;
