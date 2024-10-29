import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

import swal from '@sweetalert/with-react';

import { duckDetailsQueryKey } from '$/hooks/duck/useDuckDetails';
import useMutantDetails from '$/hooks/mutant/useMutantDetails';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { authTypeSelector } from '$/store/selectors';
import showError from '$/utils/showError';

import { getSuccessClaimMessage } from '../config';

const useClaimHandlers = (): (() => void) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    const { data } = useMutantDetails(nftId);
    const invalidateCache = useInvalidateQueryCache(duckDetailsQueryKey(nftId));

    const authType = useSelector(authTypeSelector);

    const { data: extraFee } = useOracleStaticValue('extraFee');

    return useEffectiveCallback(async () => {
        try {
            const { transaction, waitForTransaction } = await transactionService.invokeAuthService(
                authService.farmingMutantClaim,
                authType,
                data?.assetDetails.assetId,
                extraFee,
            );

            await waitForTransaction();
            await invalidateCache();
            await swal(getSuccessClaimMessage({ transaction, t }));
        } catch (err) {
            showError(err, t);
        }
    });
};

export default useClaimHandlers;
