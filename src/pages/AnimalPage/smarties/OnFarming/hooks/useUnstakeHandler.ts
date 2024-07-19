import { useTranslation } from 'react-i18next';

import { AnimalType } from '$shared/types/animals';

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
import { useAnimalDetails } from '$/hooks/animals';
import { animalDetailsQueryKey } from '$/hooks/animals/useAnimalDetails';

import { useImageCacheReset } from '../../../hooks';

const useInvokeUnstake = (animalId: animalId, animalType: AnimalType) => {
    const { authType } = useAuth();
    const { data: animal } = useAnimalDetails(animalId, animalType);
    const invalidateQueryCache = useInvalidateQueryCache(animalDetailsQueryKey(animalId));
    const { data: extraFee } = useOracleStaticValue('extraFee');

    return useEffectiveCallback(async () => {
        if (!animal) {
            return;
        }

        const { waitForTransaction } = await transactionService.invokeAuthService(
            authService.unstakeAnimalNFT,
            authType,
            animal.assetId,
            extraFee,
            animalType,
        );

        await waitForTransaction();
        return invalidateQueryCache();
    });
};

const useOnFarmingHandlers = (animalType: AnimalType): (() => Promise<void>) => {
    const { nftId } = useRouteParams(ROUTES[animalType]);
    const { t } = useTranslation();
    const openCharityModal = useJuneFirstCharityModalOpener();
    const invokeUnstake = useInvokeUnstake(nftId, animalType);
    const imageCacheReset = useImageCacheReset();

    return useEffectiveCallback(async () => {
        try {
            await invokeUnstake();
            imageCacheReset();

            showSuccessMessage(t, `${animalType.toLowerCase()}_page.farming.removed_from_farming`);
            openCharityModal();
        } catch (err) {
            showError(err, t);
        }
    });
};

export default useOnFarmingHandlers;
