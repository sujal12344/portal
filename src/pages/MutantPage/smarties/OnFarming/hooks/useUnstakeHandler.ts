import { useTranslation } from 'react-i18next';
import useMutantDetails, { mutantDetailsV2QueryKey } from '$/hooks/mutant/useMutantDetailsV2';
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
import { capitalize, singularize } from '$shared/utils/string';

const useInvokeUnstake = (mutantId: string) => {
    const { authType } = useAuth();
    const { data: mutant } = useMutantDetails(mutantId);
    const invalidateQueryCache = useInvalidateQueryCache(mutantDetailsV2QueryKey(mutantId));
    const { data: extraFee } = useOracleStaticValue('extraFee');

    return useEffectiveCallback(async () => {
        if (!mutantId) {
            return;
        }

        const { waitForTransaction } = await transactionService.invokeAuthService(
            authService.unstakeMutantNFT,
            authType,
            mutant?.assetId,
            extraFee,
        );

        await waitForTransaction();
        return invalidateQueryCache();
    });
};

const useOnFarmingHandlers = (): (() => Promise<void>) => {
    const { nftId } = useRouteParams();
    const { t } = useTranslation('AnimalPage');
    const invokeUnstake = useInvokeUnstake(nftId);
    const imageCacheReset = useImageCacheReset();

    const capitalizedAnimalType = capitalize(singularize(t(`animals.mutant`, { ns: 'translations' })));

    return useEffectiveCallback(async () => {
        try {
            await invokeUnstake();
            imageCacheReset();

            showSuccessMessage(t, `main_tab.on_farming.removed_from_farming`, {
                animalType: capitalizedAnimalType,
            });
        } catch (err) {
            showError(err, t);
        }
    });
};

export default useOnFarmingHandlers;
