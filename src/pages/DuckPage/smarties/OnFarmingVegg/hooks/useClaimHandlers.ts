import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { useSetRecoilState } from 'recoil';

import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useTaskCompletionCheck from '$/hooks/tasks/useTaskCompletionCheck';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { authTypeSelector } from '$/store/selectors';
import showError from '$/utils/showError';

import { getSuccessClaimMessage } from '../config';
import { duckPageRefetchAtom } from '$/pages/DuckPage/config';

const useOnFarmingVeggHandlers = (): (() => void) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation(['AnimalPage', 'translations'], { nsMode: 'fallback' });

    // Ensure 'data' is always destructurable
    const { data = {} } = nftId ? useDuckDetailsV2(nftId) : {};
    const { assetId } = data as Partial<Record<string, string>>;

    const authType = useSelector(authTypeSelector);
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const setTs = useSetRecoilState(duckPageRefetchAtom);
    const { checkTaskCompletion } = useTaskCompletionCheck();

    return useEffectiveCallback(async () => {
        try {
            const { transaction, waitForTransaction } = await transactionService.invokeAuthService(
                authService.farmingVeggClaim,
                authType,
                assetId,
                extraFee,
            );

            await waitForTransaction();
            setTs(Date.now());
            const swal = withReactContent(Swal);
            await swal.fire(getSuccessClaimMessage({ transaction, t }));

            // Check for task completion (VEGG500000 and VEGG10000000 tasks)
            try {
                await checkTaskCompletion();
            } catch (error) {
                console.error('[useClaimHandlers] Failed to check task completion:', error);
            }
        } catch (err) {
            showError(err, t);
        }
    });
};

export default useOnFarmingVeggHandlers;
