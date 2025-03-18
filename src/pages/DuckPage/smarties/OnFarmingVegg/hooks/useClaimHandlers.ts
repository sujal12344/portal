import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';
import { duckDetailsQueryKey } from '$/hooks/duck/useDuckDetails';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { authTypeSelector } from '$/store/selectors';
import showError from '$/utils/showError';

import { getSuccessClaimMessage } from '../config';

const useOnFarmingVeggHandlers = (): (() => void) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    // Ensure 'data' is always destructurable
    const { data = {} } = nftId ? useDuckDetailsV2(nftId) : {};
    const { assetId } = data as Partial<Record<string, string>>;

    const invalidateCache = useInvalidateQueryCache(duckDetailsQueryKey(nftId || ''));

    const authType = useSelector(authTypeSelector);
    const { data: extraFee } = useOracleStaticValue('extraFee');

    return useEffectiveCallback(async () => {
        try {
            const { transaction, waitForTransaction } = await transactionService.invokeAuthService(
                authService.farmingVeggClaim,
                authType,
                assetId,
                extraFee,
            );

            await waitForTransaction();
            await invalidateCache();
            const swal = withReactContent(Swal);
            await swal.fire(getSuccessClaimMessage({ transaction, t }));
        } catch (err) {
            showError(err, t);
        }
    });
};

export default useOnFarmingVeggHandlers;
