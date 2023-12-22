import { useHistory, useLocation, useParams } from 'react-router-dom';
import { useContext } from 'react';
import { useSelector } from 'react-redux';
import { useQueryClient } from 'react-query';
import { useTranslation } from 'react-i18next';

import { isJackpot } from '$shared/domain/ducks';

import { PerchContext } from '$/hooks/items/UsePerches';
import { useDuckDetails } from '$/hooks/duck';
import { usePerchPrice } from '$/hooks/items';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import { showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import getUrl from '$/utils/getUrl';
import showError from '$/utils/showError';
import { ROUTES } from '$/constants';
import { EDuckTabs } from '$/types/duck';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { ETurtleTabs } from '$/types/turtle';

import { useImageCacheReset } from '../../hooks';

const useFarmingHandlers = (): { handleSend: () => void; handleBuyAndSend: () => void } => {
    const history = useHistory();
    const queryClient = useQueryClient();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const imageCacheReset = useImageCacheReset();

    const { data, data: { assetId, name } = {} } = useDuckDetails(nftId);
    const { data: perchPrice } = usePerchPrice();

    const { pathname } = useLocation();
    const isDuck = pathname.includes('duck');

    const authType = useSelector(authTypeSelector);

    const { data: extraFee } = useOracleStaticValue('extraFee');

    const { perchColorLetter } = useContext(PerchContext);

    const handleSend = useEffectiveCallback(async () => {
        if (!data) {
            return;
        }
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.stakeNFT,
                authType,
                assetId,
                isJackpot(data),
                perchColorLetter,
                extraFee,
            );

            await waitForTransaction();
            imageCacheReset();
            await queryClient.invalidateQueries(['duck-details', nftId]);

            if (isDuck) {
                history.push(getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN }));
            } else {
                history.push(getUrl(ROUTES.TURTLE, { nftId, tab: ETurtleTabs.MAIN }));
            }
            showSuccessMessage(t, 'portfolio.sent_to_farming', { duckName: name });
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
                authService.buyPerch,
                authType,
                perchColorLetter,
                perchPrice.discountedPrice,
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
