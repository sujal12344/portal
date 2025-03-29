import { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from 'react-query';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';

import { ROUTES } from '$/constants';
import { SandContext, useSandPrice } from '$/hooks/items/UseSand';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { useTurtleDetailsV2 } from '$/hooks/turtle';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import { ETurtleTabs } from '$/types/turtle';
import getUrl from '$/utils/getUrl';
import showError from '$/utils/showError';

import { useImageCacheReset } from '../../hooks';

const useFarmingHandlers = (): { handleSend: () => void; handleBuyAndSend: () => void } => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const imageCacheReset = useImageCacheReset();

    const { data, data: { assetId, name } = {} } = useTurtleDetailsV2(nftId || '');
    const { data: sandPrice } = useSandPrice();
    const { sandColorLetter } = useContext(SandContext);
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
                extraFee,
            );

            await waitForTransaction();
            imageCacheReset();
            await queryClient.invalidateQueries(['turtle-details', nftId]);

            navigate(getUrl(ROUTES.TURTLE, { nftId, tab: ETurtleTabs.MAIN }));

            showSuccessMessage(t, 'portfolio.sent_to_farming', { turtleName: name });
        } catch (err) {
            showError(err, t);
        }
    });

    const handleBuyAndSend = useEffectiveCallback(async () => {
        if (sandPrice == null) {
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyTurtleBeach,
                authType,
                sandColorLetter,
                sandPrice,
                extraFee,
            );

            await waitForTransaction();
            await handleSend();

            showSuccessMessage(t, 'animal_page.popups.stake_item_bought', { stakeItem: t('stake_items.beach') });
        } catch (err) {
            showError(err, t);
        }
    });

    return { handleSend, handleBuyAndSend };
};

export default useFarmingHandlers;
