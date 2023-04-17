import { useSelector } from 'react-redux';
import { useHistory, useParams } from 'react-router-dom';
import { useQueryClient } from 'react-query';
import { useTranslation } from 'react-i18next';

import { useDuckDetails } from '$/hooks/duck';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import { showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import getUrl from '$/utils/getUrl';
import showError from '$/utils/showError';
import { ROUTES } from '$/constants';
import { EDuckTabs } from '$/types/duck';

import { useImageCacheReset } from '../../hooks';

const useMetaraceHandlers = (): { handleSend: () => void; handleBuyAndSend: () => void } => {
    const history = useHistory();
    const queryClient = useQueryClient();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const imageCacheReset = useImageCacheReset();

    const { data: { assetId, name } = {} } = useDuckDetails(nftId);

    const authType = useSelector(authTypeSelector);

    const handleSend = useEffectiveCallback(async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.lockDuckForMetarace,
                authType,
                assetId,
            );

            await waitForTransaction();
            imageCacheReset();
            await queryClient.invalidateQueries(['duck-details', nftId]);

            history.push(getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN }));

            showSuccessMessage(t, 'portfolio.sent_to_metarace', { duckName: name });
        } catch (err) {
            showError(err, t);
        }
    });

    const handleBuyAndSend = useEffectiveCallback(async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyRacerSuit,
                authType,
            );

            await waitForTransaction();
            await handleSend();

            showSuccessMessage(t, 'portfolio.you_bought_suit');
        } catch (err) {
            showError(err, t);
        }
    });

    return { handleSend, handleBuyAndSend };
};

export default useMetaraceHandlers;
