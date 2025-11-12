import { useTranslation } from 'react-i18next';

import { AnimalType } from '$shared/types/animals';

import useAnimalDetailsV2, { animalDetailsQueryKey } from '$/hooks/animals/useAnimalDetailsV2';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { useRouteParams } from '$/hooks/react-router';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import showError from '$/utils/showError';
import { capitalize, singularize } from '$shared/utils';

const useInvokeUnstake = (animalId: animalId, animalType: AnimalType) => {
    const { authType } = useAuth();
    const { data: animal } = useAnimalDetailsV2(animalId, animalType);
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

const useOnFarmingHandlers = (animalType: AnimalType, refetch: () => void): (() => Promise<void>) => {
    const { nftId } = useRouteParams();
    const { t } = useTranslation('AnimalPage');
    const invokeUnstake = useInvokeUnstake(nftId, animalType);

    const capitalizedAnimalType = capitalize(
        singularize(t(`animals.${animalType.toLowerCase()}`, { ns: 'translations' })),
    );

    return useEffectiveCallback(async () => {
        try {
            await invokeUnstake();
            refetch();
            showSuccessMessage(t, `main_tab.on_farming.removed_from_farming`, {
                animalType: capitalizedAnimalType,
            });
        } catch (err) {
            showError(err, t);
        }
    });
};

export default useOnFarmingHandlers;
