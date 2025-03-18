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
import ducksService from '$/services/api/ducks';

import { getSuccessClaimMessage } from '../config';

const useOnFarmingHandlers = (): (() => void) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    const { data: { assetId, locks = [] } = {} } = useDuckDetailsV2(nftId || '');
    const house = ducksService.getDuckHouseByLock(locks);
    const invalidateCache = useInvalidateQueryCache(duckDetailsQueryKey(nftId || ''));

    const authType = useSelector(authTypeSelector);

    const { data: extraFee } = useOracleStaticValue('extraFee');

    return useEffectiveCallback(async () => {
        const swal = withReactContent(Swal);
        try {
            if (house) {
                const { transaction, waitForTransaction } = await transactionService.invokeAuthService(
                    authService.claimRewardDuckIntoHouse,
                    authType,
                    house.type,
                    assetId || '',
                    extraFee,
                );
                await waitForTransaction();
                await invalidateCache();
                await swal.fire(getSuccessClaimMessage({ transaction, t }));
            } else {
                const { transaction, waitForTransaction } = await transactionService.invokeAuthService(
                    authService.farmingClaim,
                    authType,
                    assetId,
                    extraFee,
                );

                await waitForTransaction();
                await invalidateCache();
                await swal.fire(getSuccessClaimMessage({ transaction, t }));
            }
        } catch (err) {
            showError(err, t);
        }
    });
};

export default useOnFarmingHandlers;
