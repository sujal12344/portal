import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import swal from '@sweetalert/with-react';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { turtleDetailsQueryKey } from '$/hooks/turtle/useTurtleDetails';
import useJuneFirstCharityModalOpener from '$/hooks/useJuneFirstCharityModalOpener';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import { authTypeSelector } from '$/store/selectors';
import showError from '$/utils/showError';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { useTurtleDetails } from '$/hooks/turtle';

import { getSuccessClaimMessage } from '../config';

const useOnFarmingHandlers = (): (() => void) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    const { data: { assetId } = {} } = useTurtleDetails(nftId);
    const openCharityModal = useJuneFirstCharityModalOpener();
    const invalidateCache = useInvalidateQueryCache(turtleDetailsQueryKey(nftId));

    const authType = useSelector(authTypeSelector);

    const { data: extraFee } = useOracleStaticValue('extraFee');

    return useEffectiveCallback(async () => {
        try {
            const { transaction, waitForTransaction } = await transactionService.invokeAuthService(
                authService.turtleFarmingClaim,
                authType,
                assetId,
                extraFee,
            );

            await waitForTransaction();
            await invalidateCache();

            await swal(getSuccessClaimMessage({ transaction, t }));
            openCharityModal();
        } catch (err) {
            showError(err, t);
        }
    });
};

export default useOnFarmingHandlers;
