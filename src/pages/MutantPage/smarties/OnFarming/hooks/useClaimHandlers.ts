import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

import { duckDetailsQueryKey } from '$/hooks/duck/useDuckDetails';
import useMutantDetails from '$/hooks/mutant/useMutantDetailsV2';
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

    const { data } = useMutantDetails(nftId || '');
    const invalidateCache = useInvalidateQueryCache(duckDetailsQueryKey(nftId || ''));

    const authType = useSelector(authTypeSelector);

    const { data: extraFee } = useOracleStaticValue('extraFee');

    return useEffectiveCallback(async () => {
        try {
            const { transaction, waitForTransaction } = await transactionService.invokeAuthService(
                authService.farmingMutantClaim,
                authType,
                data?.assetId,
                extraFee,
            );
            const swal = withReactContent(Swal);
            await waitForTransaction();
            await invalidateCache();
            await swal.fire(getSuccessClaimMessage({ transaction, t }));
        } catch (err) {
            showError(err, t);
        }
    });
};

export default useClaimHandlers;
