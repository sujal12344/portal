import { useTranslation } from 'react-i18next';
import { useQueryClient } from 'react-query';
import { useSelector } from 'react-redux';
import { generatePath } from 'react-router';
import { useNavigate, useParams } from 'react-router-dom';

import { ROUTES } from '$/constants';
import useDappStatic from '$/hooks/dapp/useDappStatic';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import duckHuntService from '$/services/api/duck-hunt';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import { EDuckTabs } from '$/types/duck';
import showError from '$/utils/showError';
import { useSetRecoilState } from 'recoil';
import { duckPageRefetchAtom } from '../../config';

const useHuntHandlers = (): { handleSend: () => void; handleBuyAndSend: () => void } => {
    const navigate = useNavigate();
    const { data: glassesPrice } = useDappStatic(duckHuntService, 'accessItemPrice');
    const queryClient = useQueryClient();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const setTs = useSetRecoilState(duckPageRefetchAtom);
    const { data: { assetId, name } = { assetId: '' } } = useDuckDetailsV2(nftId || '');

    const authType = useSelector(authTypeSelector);
    const { data: extraFee } = useOracleStaticValue('extraFee');

    const handleSend = useEffectiveCallback(async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.lockDuckForHunt,
                authType,
                assetId,
                extraFee,
            );

            await waitForTransaction();
            setTs(Date.now());
            navigate(generatePath(ROUTES.DUCK, { nftId: nftId ?? null, tab: EDuckTabs.MAIN }), { replace: true });

            showSuccessMessage(t, 'portfolio.sent_to_duck_hunt', { duckName: name });
        } catch (err) {
            showError(err, t);
        }
    });

    const handleBuyAndSend = useEffectiveCallback(async () => {
        if (glassesPrice == null) {
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyGlassesAndLockDuckForHunt,
                authType,
                assetId,
                glassesPrice,
                extraFee,
            );

            await waitForTransaction();
            setTs(Date.now());
            await queryClient.invalidateQueries(['duck-details', nftId]);
            navigate(generatePath(ROUTES.DUCK, { nftId: nftId ?? null, tab: EDuckTabs.MAIN }), { replace: true });

            showSuccessMessage(t, 'portfolio.you_bought_glasses');
        } catch (err) {
            showError(err, t);
        }
    });

    return { handleSend, handleBuyAndSend };
};

export default useHuntHandlers;
