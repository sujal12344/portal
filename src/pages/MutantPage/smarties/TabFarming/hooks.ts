import { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';

import { ROUTES } from '$/constants';
import { MutariumContext } from '$/hooks/items/useMutariums';
import useMutantDetails from '$/hooks/mutant/useMutantDetailsV2';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import { EMutantTabs } from '$/types/mutant';
import getUrl from '$/utils/getUrl';
import showError from '$/utils/showError';

import { useImageCacheReset } from '../../hooks';

const useFarmingHandlers = (buyPrice: number): { handleSend: () => void; handleBuyAndSend: () => void } => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation(['AnimalPage', 'translations'], { nsMode: 'fallback' });
    const imageCacheReset = useImageCacheReset();

    const { data } = useMutantDetails(nftId || '');
    const { mutariumColorLetter } = useContext(MutariumContext);

    const authType = useSelector(authTypeSelector);

    const { data: extraFee } = useOracleStaticValue('extraFee');

    const handleSend = useEffectiveCallback(async () => {
        if (!data) {
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.stakeMutantNFT,
                authType,
                data?.assetId,
                extraFee,
            );

            await waitForTransaction();
            imageCacheReset();
            await queryClient.invalidateQueries({ queryKey: ['mutant-details', nftId] });

            navigate(getUrl(ROUTES.MUTANT, { nftId, tab: EMutantTabs.MAIN }));

            showSuccessMessage(t, 'farming_tab.sent_to_farming', { animalName: data.name });
        } catch (err) {
            showError(err, t);
        }
    });

    const handleBuyAndSend = useEffectiveCallback(async () => {
        if (buyPrice == null) {
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyMutuarium,
                authType,
                mutariumColorLetter,
                buyPrice,
                extraFee,
            );

            await waitForTransaction();
            await handleSend();

            showSuccessMessage(t, 'popups.stake_item_bought', { stakeItem: t('stake_items.mutarium').toLowerCase() });
        } catch (err) {
            showError(err, t);
        }
    });

    return { handleSend, handleBuyAndSend };
};

export default useFarmingHandlers;
