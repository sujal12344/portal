import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useLocation, useParams } from 'react-router-dom';

import swal from '@sweetalert/with-react';

import { AnimalType } from '$shared/types/animals';

import { useAnimalDetailsV2 } from '$/hooks/animals';
import { duckDetailsQueryKey } from '$/hooks/duck/useDuckDetails';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { authTypeSelector } from '$/store/selectors';
import showError from '$/utils/showError';

import { getSuccessClaimMessage } from '../config';

const useOnFarmingHandlers = (refetch?: () => void): (() => void) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const animalType = useLocation().pathname.split('/')[1].toUpperCase() as AnimalType;
    const { data } = useAnimalDetailsV2(nftId, animalType as AnimalType);
    const assetId = data?.assetId;

    const invalidateCache = useInvalidateQueryCache(duckDetailsQueryKey(nftId));

    const authType = useSelector(authTypeSelector);

    const { data: extraFee } = useOracleStaticValue('extraFee');

    return useEffectiveCallback(async () => {
        try {
            const { transaction, waitForTransaction } = await transactionService.invokeAuthService(
                authService.animalFarmingClaim,
                authType,
                assetId,
                extraFee,
                animalType === AnimalType.CANINES ? AnimalType.CANINES : AnimalType.FELINES,
            );

            await waitForTransaction();
            await invalidateCache();
            await swal(getSuccessClaimMessage({ transaction, t, animalType }));
            if (refetch) refetch();
        } catch (err) {
            showError(err, t);
        }
    });
};

export default useOnFarmingHandlers;
