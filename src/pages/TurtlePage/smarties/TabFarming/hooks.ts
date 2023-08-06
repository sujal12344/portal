import { useHistory, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useQueryClient } from 'react-query';
import { useTranslation } from 'react-i18next';
import { useContext } from 'react';

import { usePerchPrice } from '$/hooks/items';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import { showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import getUrl from '$/utils/getUrl';
import showError from '$/utils/showError';
import { ROUTES } from '$/constants';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { ETurtleTabs } from '$/types/turtle';
import { useTurtleDetails } from '$/hooks/turtle';
import { PerchContext } from '$/hooks/items/UsePerches';

import { useImageCacheReset } from '../../hooks';

const useFarmingHandlers = (): { handleSend: () => void; handleBuyAndSend: () => void } => {
    const history = useHistory();
    const queryClient = useQueryClient();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const imageCacheReset = useImageCacheReset();

    const { data, data: { assetId, name } = {} } = useTurtleDetails(nftId);
    const { data: perchPrice } = usePerchPrice();
    const { perchColorLetter } = useContext(PerchContext);

    const authType = useSelector(authTypeSelector);

    const { data: extraFee } = useOracleStaticValue('extraFee');

    const handleSend = useEffectiveCallback(async () => {
        if (!data) {
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.stakeTurtleNFT,
                authType,
                assetId,
                false,
                perchColorLetter,
                extraFee,
            );

            await waitForTransaction();
            imageCacheReset();
            await queryClient.invalidateQueries(['turtle-details', nftId]);

            history.push(getUrl(ROUTES.TURTLE, { nftId, tab: ETurtleTabs.MAIN }));

            showSuccessMessage(t, 'portfolio.sent_to_farming', { turtleName: name });
        } catch (err) {
            showError(err, t);
        }
    });

    const handleBuyAndSend = useEffectiveCallback(async () => {
        if (perchPrice == null) {
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyTurtlePerch,
                authType,
                perchColorLetter,
                perchPrice,
                extraFee,
            );

            await waitForTransaction();
            await handleSend();

            showSuccessMessage(t, 'portfolio.perch_bought');
        } catch (err) {
            showError(err, t);
        }
    });

    return { handleSend, handleBuyAndSend };
};

export default useFarmingHandlers;
