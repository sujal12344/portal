import { useSelector } from 'react-redux';
import { useHistory, useParams } from 'react-router-dom';
import { generatePath } from 'react-router';
import { useQueryClient } from 'react-query';
import { useTranslation } from 'react-i18next';

import { useDuckDetails } from '$/hooks/duck';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import duckHuntService from '$/services/api/duck-hunt';
import { showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import showError from '$/utils/showError';
import { ROUTES } from '$/constants';
import { EDuckTabs } from '$/types/duck';
import useDappStatic from '$/hooks/dapp/useDappStatic';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';

import { useImageCacheReset } from '../../hooks';

const useHuntHandlers = (): { handleSend: () => void; handleBuyAndSend: () => void } => {
    const history = useHistory();
    const { data: glassesPrice } = useDappStatic(duckHuntService, 'accessItemPrice');
    const queryClient = useQueryClient();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const imageCacheReset = useImageCacheReset();

    const { data: { assetId, name } = { assetId: '' } } = useDuckDetails(nftId);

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
            imageCacheReset();
            await queryClient.invalidateQueries(['duck-details', nftId]);

            history.replace(generatePath(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN }));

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
            imageCacheReset();
            await queryClient.invalidateQueries(['duck-details', nftId]);
            history.replace(generatePath(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN }));

            showSuccessMessage(t, 'portfolio.you_bought_glasses');
        } catch (err) {
            showError(err, t);
        }
    });

    return { handleSend, handleBuyAndSend };
};

export default useHuntHandlers;
