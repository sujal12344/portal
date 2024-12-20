import { useTranslation } from 'react-i18next';
import { useQueryClient } from 'react-query';
import { useSelector } from 'react-redux';
import { generatePath } from 'react-router';
import { useHistory, useParams } from 'react-router-dom';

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

import { useImageCacheReset } from '../../hooks';

const useHuntHandlers = (): { handleSend: () => void; handleBuyAndSend: () => void } => {
    const history = useHistory();
    const { data: glassesPrice } = useDappStatic(duckHuntService, 'accessItemPrice');
    const queryClient = useQueryClient();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const imageCacheReset = useImageCacheReset();

    const { data: { assetId, name } = { assetId: '' } } = useDuckDetailsV2(nftId);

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
