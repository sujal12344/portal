import { useHistory, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useQueryClient } from 'react-query';
import { useTranslation } from 'react-i18next';
import { useContext } from 'react';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import { showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import getUrl from '$/utils/getUrl';
import showError from '$/utils/showError';
import { ROUTES } from '$/constants';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { MutariumContext, useMutariumPrice } from '$/hooks/items/useMutariums';
import { EMutantTabs } from '$/types/mutant';
import useMutantDetails from '$/hooks/mutant/useMutantDetails';

import { useImageCacheReset } from '../../hooks';

const useFarmingHandlers = (): { handleSend: () => void; handleBuyAndSend: () => void } => {
    const history = useHistory();
    const queryClient = useQueryClient();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const imageCacheReset = useImageCacheReset();

    const { data } = useMutantDetails(nftId);
    const { data: mutariumPrice } = useMutariumPrice();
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
                data?.assetDetails?.assetId,
                extraFee,
            );

            await waitForTransaction();
            imageCacheReset();
            await queryClient.invalidateQueries(['mutant-details', nftId]);

            history.push(getUrl(ROUTES.MUTANT, { nftId, tab: EMutantTabs.MAIN }));

            showSuccessMessage(t, 'portfolio.sent_to_farming', { mutantName: data.name });
        } catch (err) {
            showError(err, t);
        }
    });

    const handleBuyAndSend = useEffectiveCallback(async () => {
        if (mutariumPrice == null) {
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyMutuarium,
                authType,
                mutariumColorLetter,
                mutariumPrice,
                extraFee,
            );

            await waitForTransaction();
            await handleSend();

            showSuccessMessage(t, 'portfolio.mutarium_bought');
        } catch (err) {
            showError(err, t);
        }
    });

    return { handleSend, handleBuyAndSend };
};

export default useFarmingHandlers;
